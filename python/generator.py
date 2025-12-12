"""
Stable Diffusion Generator Module
"""

import torch
import os
from PIL import Image


class SDGenerator:
    """Stable Diffusion image generator"""

    def __init__(self, model_path, model_type="sd15"):
        """
        Initialize the generator with a model

        Args:
            model_path: Path to the model directory or single .safetensors file
            model_type: Type of model ("sd15" or "sdxl")
        """
        self.model_path = model_path
        self.model_type = model_type
        self.pipe = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"

        self.loaded_loras = []
        self._load_pipeline()

    def _load_pipeline(self):
        """Load the diffusion pipeline"""
        from diffusers import StableDiffusionPipeline, StableDiffusionXLPipeline
        from diffusers import DPMSolverMultistepScheduler

        # Check if it's a single file or directory
        is_single_file = self.model_path.endswith('.safetensors') or self.model_path.endswith('.ckpt')

        # Also check if directory contains a single safetensors file
        if not is_single_file and os.path.isdir(self.model_path):
            safetensors_files = [f for f in os.listdir(self.model_path) if f.endswith('.safetensors') and not f.startswith('.')]
            # If there's a single large safetensors in root (not in subdirs), use single_file mode
            root_safetensors = [f for f in safetensors_files if os.path.getsize(os.path.join(self.model_path, f)) > 1_000_000_000]
            if root_safetensors:
                self.model_path = os.path.join(self.model_path, root_safetensors[0])
                is_single_file = True

        # Select appropriate pipeline based on model type
        if self.model_type == "sdxl":
            if is_single_file:
                self.pipe = StableDiffusionXLPipeline.from_single_file(
                    self.model_path,
                    torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
                )
            else:
                self.pipe = StableDiffusionXLPipeline.from_pretrained(
                    self.model_path,
                    torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
                    variant="fp16" if self.device == "cuda" else None
                )
        else:
            if is_single_file:
                self.pipe = StableDiffusionPipeline.from_single_file(
                    self.model_path,
                    torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
                    safety_checker=None,
                )
            else:
                self.pipe = StableDiffusionPipeline.from_pretrained(
                    self.model_path,
                    torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
                    safety_checker=None,
                    requires_safety_checker=False
                )

        # Use DPM++ scheduler for faster generation
        self.pipe.scheduler = DPMSolverMultistepScheduler.from_config(
            self.pipe.scheduler.config
        )

        # Move to device
        self.pipe = self.pipe.to(self.device)

        # Enable memory optimizations
        if self.device == "cuda":
            self.pipe.enable_attention_slicing()
            try:
                self.pipe.enable_xformers_memory_efficient_attention()
            except:
                pass  # xformers not available

    def generate(
        self,
        prompt,
        negative_prompt="",
        width=512,
        height=512,
        num_inference_steps=30,
        guidance_scale=7.5,
        seed=None,
        callback=None
    ):
        """
        Generate an image from a text prompt

        Args:
            prompt: Text prompt for image generation
            negative_prompt: Negative prompt (what to avoid)
            width: Image width
            height: Image height
            num_inference_steps: Number of denoising steps
            guidance_scale: CFG scale
            seed: Random seed (None for random)
            callback: Progress callback function

        Returns:
            PIL.Image: Generated image
        """
        # Set seed if provided
        generator = None
        if seed is not None:
            generator = torch.Generator(device=self.device).manual_seed(seed)

        # Ensure dimensions are multiples of 8
        width = (width // 8) * 8
        height = (height // 8) * 8

        # Generate image
        result = self.pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            width=width,
            height=height,
            num_inference_steps=num_inference_steps,
            guidance_scale=guidance_scale,
            generator=generator,
            callback=callback,
            callback_steps=1
        )

        return result.images[0]


    def img2img(
        self,
        image,
        prompt,
        negative_prompt="",
        strength=0.75,
        num_inference_steps=30,
        guidance_scale=7.5,
        seed=None,
        callback=None
    ):
        """
        Image-to-image generation
        
        Args:
            image: PIL Image to use as starting point
            prompt: Text prompt for modification
            negative_prompt: Negative prompt
            strength: How much to transform (0-1, higher = more change)
            num_inference_steps: Number of denoising steps
            guidance_scale: CFG scale
            seed: Random seed
            callback: Progress callback function
            
        Returns:
            PIL.Image: Generated image
        """
        from diffusers import StableDiffusionImg2ImgPipeline, StableDiffusionXLImg2ImgPipeline
        
        # Load img2img pipeline if not already loaded
        if not hasattr(self, 'img2img_pipe') or self.img2img_pipe is None:
            if self.model_type == "sdxl":
                self.img2img_pipe = StableDiffusionXLImg2ImgPipeline(
                    vae=self.pipe.vae,
                    text_encoder=self.pipe.text_encoder,
                    text_encoder_2=self.pipe.text_encoder_2,
                    tokenizer=self.pipe.tokenizer,
                    tokenizer_2=self.pipe.tokenizer_2,
                    unet=self.pipe.unet,
                    scheduler=self.pipe.scheduler,
                )
            else:
                self.img2img_pipe = StableDiffusionImg2ImgPipeline(
                    vae=self.pipe.vae,
                    text_encoder=self.pipe.text_encoder,
                    tokenizer=self.pipe.tokenizer,
                    unet=self.pipe.unet,
                    scheduler=self.pipe.scheduler,
                    safety_checker=None,
                    feature_extractor=None,
                    requires_safety_checker=False,
                )
            self.img2img_pipe = self.img2img_pipe.to(self.device)
        
        # Set seed
        generator = None
        if seed is not None and seed >= 0:
            generator = torch.Generator(device=self.device).manual_seed(seed)
        
        # Resize image to match model expectations
        target_size = (image.width // 8 * 8, image.height // 8 * 8)
        if image.size != target_size:
            image = image.resize(target_size, Image.LANCZOS)
        
        result = self.img2img_pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            image=image,
            strength=strength,
            num_inference_steps=num_inference_steps,
            guidance_scale=guidance_scale,
            generator=generator,
            callback=callback,
            callback_steps=1
        )
        
        return result.images[0]
    
    def inpaint(
        self,
        image,
        mask,
        prompt,
        negative_prompt="",
        num_inference_steps=30,
        guidance_scale=7.5,
        seed=None,
        callback=None
    ):
        """
        Inpainting - regenerate masked area
        
        Args:
            image: PIL Image source
            mask: PIL Image mask (white = area to regenerate)
            prompt: Text prompt for what to generate
            negative_prompt: Negative prompt
            num_inference_steps: Number of denoising steps
            guidance_scale: CFG scale
            seed: Random seed
            callback: Progress callback function
            
        Returns:
            PIL.Image: Generated image
        """
        from diffusers import StableDiffusionInpaintPipeline, StableDiffusionXLInpaintPipeline
        
        # Load inpaint pipeline if not already loaded
        if not hasattr(self, 'inpaint_pipe') or self.inpaint_pipe is None:
            # For inpainting, we need to load a separate pipeline
            # as the architecture is slightly different
            is_single_file = self.model_path.endswith('.safetensors') or self.model_path.endswith('.ckpt')
            
            if self.model_type == "sdxl":
                if is_single_file:
                    # SDXL inpainting from single file - use base pipeline
                    self.inpaint_pipe = StableDiffusionXLInpaintPipeline(
                        vae=self.pipe.vae,
                        text_encoder=self.pipe.text_encoder,
                        text_encoder_2=self.pipe.text_encoder_2,
                        tokenizer=self.pipe.tokenizer,
                        tokenizer_2=self.pipe.tokenizer_2,
                        unet=self.pipe.unet,
                        scheduler=self.pipe.scheduler,
                    )
                else:
                    self.inpaint_pipe = StableDiffusionXLInpaintPipeline.from_pretrained(
                        self.model_path,
                        torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
                    )
            else:
                # SD 1.5 inpainting - reuse components from main pipeline
                self.inpaint_pipe = StableDiffusionInpaintPipeline(
                    vae=self.pipe.vae,
                    text_encoder=self.pipe.text_encoder,
                    tokenizer=self.pipe.tokenizer,
                    unet=self.pipe.unet,
                    scheduler=self.pipe.scheduler,
                    safety_checker=None,
                    feature_extractor=None,
                    requires_safety_checker=False,
                )
            self.inpaint_pipe = self.inpaint_pipe.to(self.device)
        
        # Set seed
        generator = None
        if seed is not None and seed >= 0:
            generator = torch.Generator(device=self.device).manual_seed(seed)
        
        # Ensure consistent sizes
        target_size = (image.width // 8 * 8, image.height // 8 * 8)
        if image.size != target_size:
            image = image.resize(target_size, Image.LANCZOS)
            mask = mask.resize(target_size, Image.LANCZOS)
        
        result = self.inpaint_pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            image=image,
            mask_image=mask,
            num_inference_steps=num_inference_steps,
            guidance_scale=guidance_scale,
            generator=generator,
            callback=callback,
            callback_steps=1
        )
        
        return result.images[0]


    def load_lora(self, lora_path, weight=1.0):
        """
        Load a LoRA adapter

        Args:
            lora_path: Path to LoRA .safetensors file or folder
            weight: LoRA weight/strength (0-1)
        """
        from safetensors.torch import load_file

        if os.path.isdir(lora_path):
            # Find safetensors file in folder
            for f in os.listdir(lora_path):
                if f.endswith('.safetensors'):
                    lora_path = os.path.join(lora_path, f)
                    break

        if not os.path.exists(lora_path):
            raise ValueError(f"LoRA not found: {lora_path}")

        print(f"Loading LoRA: {lora_path}")

        try:
            # Load LoRA weights
            lora_state_dict = load_file(lora_path)

            # Apply to UNet
            self.pipe.load_lora_weights(lora_path)
            self.pipe.fuse_lora(lora_scale=weight)

            self.loaded_loras.append({"path": lora_path, "weight": weight})
            print(f"LoRA loaded successfully with weight {weight}")

        except Exception as e:
            # Fallback for custom LoRA format
            print(f"Standard loading failed, trying alternative method: {e}")
            try:
                from peft import PeftModel
                # Try loading as PEFT model
                self.pipe.unet = PeftModel.from_pretrained(self.pipe.unet, lora_path)
                self.loaded_loras.append({"path": lora_path, "weight": weight})
            except Exception as e2:
                raise ValueError(f"Failed to load LoRA: {e2}")

    def unload_lora(self):
        """Unload all LoRA adapters"""
        try:
            self.pipe.unfuse_lora()
            self.pipe.unload_lora_weights()
            self.loaded_loras = []
        except:
            pass

    def unload(self):
        """Unload the model to free memory"""
        if self.pipe is not None:
            del self.pipe
            self.pipe = None
            if self.device == "cuda":
                torch.cuda.empty_cache()
