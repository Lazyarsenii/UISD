"""
LoRA Training Module for UISD
Trains LoRA adapters for Stable Diffusion models
"""

import os
import sys
import json
import shutil
import argparse
from pathlib import Path
from PIL import Image
import torch
from tqdm import tqdm

# Training state (shared with server)
training_state = {
    "status": "idle",
    "step": 0,
    "total": 0,
    "loss": 0,
    "log": "",
    "error": None,
    "output_path": None
}

def update_state(status=None, step=None, total=None, loss=None, log=None, error=None, output_path=None):
    """Update training state"""
    if status: training_state["status"] = status
    if step is not None: training_state["step"] = step
    if total is not None: training_state["total"] = total
    if loss is not None: training_state["loss"] = loss
    if log: training_state["log"] = log
    if error: training_state["error"] = error
    if output_path: training_state["output_path"] = output_path

    # Write to file for server to read
    state_file = Path(__file__).parent / "training_state.json"
    with open(state_file, 'w') as f:
        json.dump(training_state, f)

def prepare_dataset(dataset_path, output_dir, resolution, repeats, trigger_word):
    """Prepare dataset for training"""
    update_state(log=f"Preparing dataset from {dataset_path}...")

    dataset_path = Path(dataset_path)
    output_dir = Path(output_dir)

    # Create output structure
    img_dir = output_dir / f"{repeats}_{trigger_word}"
    img_dir.mkdir(parents=True, exist_ok=True)

    # Find all images
    image_extensions = {'.jpg', '.jpeg', '.png', '.webp', '.bmp'}
    images = [f for f in dataset_path.iterdir()
              if f.suffix.lower() in image_extensions]

    if not images:
        raise ValueError(f"No images found in {dataset_path}")

    update_state(log=f"Found {len(images)} images")

    # Process images
    for i, img_path in enumerate(tqdm(images, desc="Processing images")):
        try:
            img = Image.open(img_path).convert('RGB')

            # Resize to target resolution (center crop)
            w, h = img.size
            min_dim = min(w, h)
            left = (w - min_dim) // 2
            top = (h - min_dim) // 2
            img = img.crop((left, top, left + min_dim, top + min_dim))
            img = img.resize((resolution, resolution), Image.LANCZOS)

            # Save processed image
            output_path = img_dir / f"{i:04d}.png"
            img.save(output_path, "PNG")

            # Create caption file with trigger word
            caption_path = img_dir / f"{i:04d}.txt"
            with open(caption_path, 'w') as f:
                f.write(trigger_word)

        except Exception as e:
            update_state(log=f"Error processing {img_path.name}: {e}")

    update_state(log=f"Dataset prepared: {len(images)} images")
    return img_dir.parent

def train_lora(
    dataset_path,
    output_name,
    trigger_word,
    base_model="runwayml/stable-diffusion-v1-5",
    epochs=10,
    batch_size=1,
    learning_rate=1e-4,
    resolution=512,
    network_dim=32,
    network_alpha=16,
    repeats=10,
    output_dir=None
):
    """Train a LoRA adapter"""

    try:
        update_state(status="preparing", log="Initializing training...")

        # Import training libraries
        try:
            from diffusers import StableDiffusionPipeline, DDPMScheduler
            from diffusers.loaders import LoraLoaderMixin
            from transformers import CLIPTextModel, CLIPTokenizer
            from peft import LoraConfig, get_peft_model
            import accelerate
        except ImportError as e:
            update_state(status="error", error=f"Missing dependencies: {e}. Run: pip install peft accelerate")
            return None

        device = "cuda" if torch.cuda.is_available() else "cpu"
        if device == "cpu":
            update_state(status="error", error="CUDA not available. GPU required for training.")
            return None

        update_state(log=f"Using device: {device} ({torch.cuda.get_device_name(0)})")

        # Setup output directory
        if output_dir is None:
            output_dir = Path(__file__).parent / "loras"
        else:
            output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        # Prepare dataset
        temp_dataset = Path(__file__).parent / "temp_dataset"
        if temp_dataset.exists():
            shutil.rmtree(temp_dataset)
        temp_dataset.mkdir()

        prepared_path = prepare_dataset(
            dataset_path, temp_dataset, resolution, repeats, trigger_word
        )

        update_state(status="loading", log="Loading base model...")

        # Load base model components
        tokenizer = CLIPTokenizer.from_pretrained(base_model, subfolder="tokenizer")
        text_encoder = CLIPTextModel.from_pretrained(base_model, subfolder="text_encoder")

        from diffusers import AutoencoderKL, UNet2DConditionModel
        vae = AutoencoderKL.from_pretrained(base_model, subfolder="vae")
        unet = UNet2DConditionModel.from_pretrained(base_model, subfolder="unet")
        noise_scheduler = DDPMScheduler.from_pretrained(base_model, subfolder="scheduler")

        # Move to device
        text_encoder.to(device)
        vae.to(device)
        unet.to(device)

        # Freeze VAE and text encoder
        vae.requires_grad_(False)
        text_encoder.requires_grad_(False)

        # Configure LoRA
        update_state(log="Configuring LoRA...")
        lora_config = LoraConfig(
            r=network_dim,
            lora_alpha=network_alpha,
            target_modules=["to_q", "to_k", "to_v", "to_out.0"],
            lora_dropout=0.0,
        )

        unet = get_peft_model(unet, lora_config)
        unet.print_trainable_parameters()

        # Setup optimizer
        optimizer = torch.optim.AdamW(
            unet.parameters(),
            lr=learning_rate,
            weight_decay=1e-2
        )

        # Load dataset
        from torch.utils.data import Dataset, DataLoader

        class ImageDataset(Dataset):
            def __init__(self, data_dir, tokenizer, resolution):
                self.data_dir = Path(data_dir)
                self.tokenizer = tokenizer
                self.resolution = resolution

                # Find all image-caption pairs
                self.samples = []
                for subdir in self.data_dir.iterdir():
                    if subdir.is_dir():
                        for img_file in subdir.glob("*.png"):
                            caption_file = img_file.with_suffix(".txt")
                            if caption_file.exists():
                                self.samples.append((img_file, caption_file))

            def __len__(self):
                return len(self.samples)

            def __getitem__(self, idx):
                img_path, caption_path = self.samples[idx]

                # Load image
                image = Image.open(img_path).convert("RGB")
                image = image.resize((self.resolution, self.resolution))
                image = torch.tensor(list(image.getdata())).reshape(3, self.resolution, self.resolution).float() / 127.5 - 1.0

                # Load caption
                with open(caption_path) as f:
                    caption = f.read().strip()

                # Tokenize
                tokens = self.tokenizer(
                    caption,
                    padding="max_length",
                    max_length=tokenizer.model_max_length,
                    truncation=True,
                    return_tensors="pt"
                )

                return {
                    "pixel_values": image,
                    "input_ids": tokens.input_ids.squeeze()
                }

        dataset = ImageDataset(prepared_path, tokenizer, resolution)
        dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=True)

        total_steps = len(dataloader) * epochs
        update_state(status="training", total=total_steps, log=f"Starting training: {total_steps} steps")

        # Training loop
        global_step = 0
        unet.train()

        for epoch in range(epochs):
            epoch_loss = 0
            for batch in dataloader:
                pixel_values = batch["pixel_values"].to(device)
                input_ids = batch["input_ids"].to(device)

                # Encode images to latents
                with torch.no_grad():
                    latents = vae.encode(pixel_values).latent_dist.sample() * 0.18215

                # Sample noise
                noise = torch.randn_like(latents)
                timesteps = torch.randint(0, noise_scheduler.config.num_train_timesteps, (batch_size,), device=device)
                noisy_latents = noise_scheduler.add_noise(latents, noise, timesteps)

                # Get text embeddings
                with torch.no_grad():
                    encoder_hidden_states = text_encoder(input_ids)[0]

                # Predict noise
                noise_pred = unet(noisy_latents, timesteps, encoder_hidden_states).sample

                # Calculate loss
                loss = torch.nn.functional.mse_loss(noise_pred, noise)

                # Backward pass
                loss.backward()
                optimizer.step()
                optimizer.zero_grad()

                epoch_loss += loss.item()
                global_step += 1

                if global_step % 10 == 0:
                    update_state(
                        step=global_step,
                        loss=loss.item(),
                        log=f"Epoch {epoch+1}/{epochs}, Step {global_step}/{total_steps}, Loss: {loss.item():.4f}"
                    )

            avg_loss = epoch_loss / len(dataloader)
            update_state(log=f"Epoch {epoch+1} completed. Average loss: {avg_loss:.4f}")

        # Save LoRA
        update_state(status="saving", log="Saving LoRA weights...")

        lora_output_path = output_dir / f"{output_name}.safetensors"
        unet.save_pretrained(output_dir / output_name)

        # Also save as single safetensors file
        try:
            from safetensors.torch import save_file
            lora_state_dict = {}
            for name, param in unet.named_parameters():
                if "lora" in name.lower():
                    lora_state_dict[name] = param.data.cpu()
            save_file(lora_state_dict, lora_output_path)
        except:
            pass

        # Cleanup
        if temp_dataset.exists():
            shutil.rmtree(temp_dataset)

        update_state(
            status="completed",
            step=total_steps,
            log=f"Training completed! LoRA saved to: {lora_output_path}",
            output_path=str(lora_output_path)
        )

        return str(lora_output_path)

    except Exception as e:
        import traceback
        error_msg = f"{str(e)}\n{traceback.format_exc()}"
        update_state(status="error", error=error_msg, log=f"Training failed: {e}")
        return None

def main():
    parser = argparse.ArgumentParser(description="Train LoRA for Stable Diffusion")
    parser.add_argument("--dataset", required=True, help="Path to dataset folder")
    parser.add_argument("--output", required=True, help="Output name for LoRA")
    parser.add_argument("--trigger", required=True, help="Trigger word")
    parser.add_argument("--epochs", type=int, default=10)
    parser.add_argument("--batch-size", type=int, default=1)
    parser.add_argument("--lr", type=float, default=1e-4)
    parser.add_argument("--resolution", type=int, default=512)
    parser.add_argument("--network-dim", type=int, default=32)
    parser.add_argument("--repeats", type=int, default=10)

    args = parser.parse_args()

    train_lora(
        dataset_path=args.dataset,
        output_name=args.output,
        trigger_word=args.trigger,
        epochs=args.epochs,
        batch_size=args.batch_size,
        learning_rate=args.lr,
        resolution=args.resolution,
        network_dim=args.network_dim,
        repeats=args.repeats
    )

if __name__ == "__main__":
    main()
