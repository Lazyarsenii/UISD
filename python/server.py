"""
UISD Backend Server - Flask API for Stable Diffusion
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import sys
import json
import base64
import shutil
from io import BytesIO
import threading

app = Flask(__name__)
CORS(app)

# Global state
generator = None
generation_progress = {"status": "idle", "step": 0, "total": 0}
custom_models_dir = None  # Custom directory for models

# Available models with download links
MODELS = {
    # SD 1.5 Models
    "realistic_vision_v6": {
        "name": "Realistic Vision v6.0",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Найкраща модель для реалістичних фото людей та портретів",
        "download_url": "https://civitai.com/models/4201/realistic-vision-v60-b1"
    },
    "dreamshaper_v8": {
        "name": "DreamShaper v8",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Універсальна модель для різних стилів - від реалізму до фантастики",
        "download_url": "https://civitai.com/models/4384/dreamshaper"
    },
    "deliberate_v2": {
        "name": "Deliberate v2",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Детальні ілюстрації та художні зображення",
        "download_url": "https://civitai.com/models/4823/deliberate"
    },
    "majicmix_realistic": {
        "name": "MajicMix Realistic",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Азійські обличчя, реалістичні портрети",
        "download_url": "https://civitai.com/models/43331/majicmix-realistic"
    },
    "epicrealism": {
        "name": "epiCRealism",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Фотореалістичні зображення високої якості",
        "download_url": "https://civitai.com/models/25694/epicrealism"
    },
    "cyberrealistic": {
        "name": "CyberRealistic",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Реалістичні портрети з кінематографічним стилем",
        "download_url": "https://civitai.com/models/15003/cyberrealistic"
    },
    "absolutereality": {
        "name": "AbsoluteReality",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Максимально реалістичні фотографії",
        "download_url": "https://civitai.com/models/81458/absolutereality"
    },
    "revanimated": {
        "name": "ReV Animated",
        "type": "sd15",
        "size_gb": 2.5,
        "description": "2.5D аніме та напів-реалістичний стиль",
        "download_url": "https://civitai.com/models/7371/rev-animated"
    },
    "ghostmix": {
        "name": "GhostMix",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Аніме стиль з гарною деталізацією",
        "download_url": "https://civitai.com/models/36520/ghostmix"
    },
    "meinamix": {
        "name": "MeinaMix",
        "type": "sd15",
        "size_gb": 2.0,
        "description": "Якісний аніме стиль",
        "download_url": "https://civitai.com/models/7240/meinamix"
    },
    # SDXL Models
    "sdxl_base": {
        "name": "SDXL Base 1.0",
        "type": "sdxl",
        "size_gb": 6.5,
        "description": "Офіційна базова SDXL модель від Stability AI (1024x1024)",
        "download_url": "https://civitai.com/models/101055/sd-xl"
    },
    "juggernaut_xl": {
        "name": "Juggernaut XL",
        "type": "sdxl",
        "size_gb": 6.5,
        "description": "Топова SDXL модель для фотореалізму",
        "download_url": "https://civitai.com/models/133005/juggernaut-xl"
    },
    "dreamshaperxl": {
        "name": "DreamShaper XL",
        "type": "sdxl",
        "size_gb": 6.5,
        "description": "SDXL версія популярної DreamShaper",
        "download_url": "https://civitai.com/models/112902/dreamshaper-xl"
    },
    "realvisxl": {
        "name": "RealVisXL",
        "type": "sdxl",
        "size_gb": 6.5,
        "description": "SDXL модель для реалістичних фото",
        "download_url": "https://civitai.com/models/139562/realvisxl-v40"
    }
}

def get_config_path():
    """Get config file path"""
    base_dir = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(base_dir, "config.json")

def load_config():
    """Load configuration"""
    global custom_models_dir
    config_path = get_config_path()
    if os.path.exists(config_path):
        with open(config_path, 'r') as f:
            config = json.load(f)
            custom_models_dir = config.get("models_dir")

def save_config():
    """Save configuration"""
    config_path = get_config_path()
    config = {"models_dir": custom_models_dir}
    with open(config_path, 'w') as f:
        json.dump(config, f)

def get_models_dir():
    """Get the models directory path"""
    global custom_models_dir
    if custom_models_dir and os.path.exists(custom_models_dir):
        return custom_models_dir
    base_dir = os.path.dirname(os.path.abspath(__file__))
    models_dir = os.path.join(base_dir, "models")
    os.makedirs(models_dir, exist_ok=True)
    return models_dir

def get_folder_size(path):
    """Get folder size in bytes"""
    total = 0
    if os.path.exists(path):
        for dirpath, dirnames, filenames in os.walk(path):
            for f in filenames:
                fp = os.path.join(dirpath, f)
                if os.path.exists(fp):
                    total += os.path.getsize(fp)
    return total

def format_size(bytes):
    """Format bytes to human readable"""
    if bytes >= 1024**3:
        return f"{bytes / (1024**3):.1f} GB"
    elif bytes >= 1024**2:
        return f"{bytes / (1024**2):.1f} MB"
    else:
        return f"{bytes / 1024:.1f} KB"

# Load config on startup
load_config()

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "ok"})

@app.route('/api/settings/models-dir', methods=['GET'])
def get_models_directory():
    """Get current models directory"""
    return jsonify({"path": get_models_dir()})

@app.route('/api/settings/models-dir', methods=['POST'])
def set_models_directory():
    """Set custom models directory"""
    global custom_models_dir
    data = request.json
    path = data.get('path')

    if not path:
        return jsonify({"error": "Path is required"}), 400

    # Create directory if it doesn't exist
    try:
        os.makedirs(path, exist_ok=True)
        custom_models_dir = path
        save_config()
        return jsonify({"status": "ok", "path": path})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/api/models', methods=['GET'])
def list_models():
    """List available models and their download status"""
    models_dir = get_models_dir()
    result = []
    found_ids = set()

    # First, add predefined models
    for model_id, model_info in MODELS.items():
        # Check multiple possible paths for the model
        model_path = os.path.join(models_dir, model_id)
        safetensors_file = os.path.join(models_dir, model_id + '.safetensors')

        is_downloaded = False
        actual_size = None

        # Check if model exists as safetensors file
        if os.path.exists(safetensors_file):
            is_downloaded = True
            actual_size = format_size(os.path.getsize(safetensors_file))
        # Check if model exists in folder
        elif os.path.exists(model_path) and os.path.isdir(model_path):
            # Check for safetensors, bin files, or model_index.json
            contents = os.listdir(model_path)
            has_model_files = any(
                f.endswith('.safetensors') or f.endswith('.bin') or f == 'model_index.json'
                for f in contents
            )
            # Also check subdirectories for model files
            if not has_model_files:
                for subdir in contents:
                    subdir_path = os.path.join(model_path, subdir)
                    if os.path.isdir(subdir_path):
                        subdir_contents = os.listdir(subdir_path)
                        if any(f.endswith('.safetensors') or f.endswith('.bin') for f in subdir_contents):
                            has_model_files = True
                            break
            is_downloaded = has_model_files
            if is_downloaded:
                actual_size = format_size(get_folder_size(model_path))

        result.append({
            "id": model_id,
            "name": model_info["name"],
            "type": model_info["type"],
            "description": model_info.get("description", ""),
            "download_url": model_info.get("download_url", ""),
            "downloaded": is_downloaded,
            "size_gb": model_info["size_gb"],
            "actual_size": actual_size,
            "is_custom": False
        })
        found_ids.add(model_id)

    # Scan models directory for custom models
    if os.path.exists(models_dir):
        for item in os.listdir(models_dir):
            item_path = os.path.join(models_dir, item)

            # Skip if already in predefined models
            if item in found_ids:
                continue

            # Check if it's a safetensors file directly in models dir
            if item.endswith('.safetensors'):
                model_id = item.replace('.safetensors', '')
                model_name = model_id.replace('_', ' ').replace('-', ' ').title()
                file_size = os.path.getsize(item_path)

                result.append({
                    "id": model_id,
                    "name": model_name,
                    "type": "sd15",  # Default, will auto-detect on load
                    "downloaded": True,
                    "downloading": False,
                    "size_gb": round(file_size / (1024**3), 1),
                    "actual_size": format_size(file_size),
                    "is_custom": True,
                    "file_path": item_path
                })
                found_ids.add(model_id)

            # Check if it's a folder with safetensors inside
            elif os.path.isdir(item_path):
                # Look for safetensors files in the folder
                safetensors_files = [f for f in os.listdir(item_path) if f.endswith('.safetensors')]
                has_model = len(safetensors_files) > 0 or os.path.exists(os.path.join(item_path, 'model_index.json'))

                if has_model:
                    model_id = item
                    model_name = item.replace('_', ' ').replace('-', ' ').title()
                    folder_size = get_folder_size(item_path)

                    # Detect type based on size (SDXL models are usually > 5GB)
                    model_type = "sdxl" if folder_size > 5 * 1024**3 else "sd15"

                    result.append({
                        "id": model_id,
                        "name": model_name,
                        "type": model_type,
                        "downloaded": True,
                        "downloading": False,
                        "size_gb": round(folder_size / (1024**3), 1),
                        "actual_size": format_size(folder_size),
                        "is_custom": True
                    })
                    found_ids.add(model_id)

    return jsonify(result)

@app.route('/api/models/prepare-folder', methods=['POST'])
def prepare_model_folder():
    """Create a folder for the model before downloading"""
    data = request.json
    model_id = data.get('model_id')

    if not model_id:
        return jsonify({"error": "Model ID is required"}), 400

    models_dir = get_models_dir()
    model_folder = os.path.join(models_dir, model_id)

    try:
        # Create folder if it doesn't exist
        os.makedirs(model_folder, exist_ok=True)

        # Get model info if available
        model_info = MODELS.get(model_id, {})
        model_name = model_info.get("name", model_id)

        return jsonify({
            "status": "ok",
            "folder_path": model_folder,
            "model_name": model_name,
            "message": f"Folder created: {model_folder}"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/models/delete', methods=['POST'])
def delete_model():
    """Delete a downloaded model"""
    global generator

    data = request.json
    model_id = data.get('model_id')

    if model_id not in MODELS:
        return jsonify({"error": "Invalid model ID"}), 400

    models_dir = get_models_dir()
    model_path = os.path.join(models_dir, model_id)

    if not os.path.exists(model_path):
        return jsonify({"error": "Model not found"}), 404

    try:
        # Unload model if it's currently loaded
        generator = None

        # Delete model folder
        shutil.rmtree(model_path)
        return jsonify({"status": "deleted", "model_id": model_id})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/models/load', methods=['POST'])
def load_model():
    """Load a model for generation"""
    global generator

    data = request.json
    model_id = data.get('model_id')
    models_dir = get_models_dir()

    # Determine model path and type
    if model_id in MODELS:
        model_path = os.path.join(models_dir, model_id)
        model_type = MODELS[model_id]["type"]
    else:
        # Custom model - check if it's a file or folder
        safetensors_path = os.path.join(models_dir, model_id + '.safetensors')
        folder_path = os.path.join(models_dir, model_id)

        if os.path.exists(safetensors_path):
            model_path = safetensors_path
        elif os.path.exists(folder_path):
            model_path = folder_path
        else:
            return jsonify({"error": "Model not found"}), 400

        # Auto-detect type based on file size
        if os.path.isfile(model_path):
            size = os.path.getsize(model_path)
        else:
            size = get_folder_size(model_path)
        model_type = "sdxl" if size > 5 * 1024**3 else "sd15"

    if not os.path.exists(model_path):
        return jsonify({"error": "Model not downloaded"}), 400

    try:
        from generator import SDGenerator
        generator = SDGenerator(model_path, model_type)
        return jsonify({"status": "loaded", "model_id": model_id})
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate', methods=['POST'])
def generate_image():
    """Generate an image"""
    global generator, generation_progress

    if generator is None:
        return jsonify({"error": "No model loaded"}), 400

    data = request.json
    prompt = data.get('prompt', '')
    negative_prompt = data.get('negative_prompt', '')
    width = data.get('width', 512)
    height = data.get('height', 512)
    steps = data.get('steps', 30)
    cfg_scale = data.get('cfg_scale', 7.5)

    if not prompt:
        return jsonify({"error": "Prompt is required"}), 400

    try:
        generation_progress = {"status": "generating", "step": 0, "total": steps}

        def progress_callback(step, timestep, latents):
            global generation_progress
            generation_progress = {"status": "generating", "step": step, "total": steps}

        image = generator.generate(
            prompt=prompt,
            negative_prompt=negative_prompt,
            width=width,
            height=height,
            num_inference_steps=steps,
            guidance_scale=cfg_scale,
            callback=progress_callback
        )

        # Convert image to base64
        buffered = BytesIO()
        image.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()

        generation_progress = {"status": "completed", "step": steps, "total": steps}

        return jsonify({
            "status": "success",
            "image": img_str
        })

    except Exception as e:
        generation_progress = {"status": "error", "error": str(e)}
        return jsonify({"error": str(e)}), 500



@app.route('/api/img2img', methods=['POST'])
def img2img():
    """Image-to-image generation"""
    global generator, generation_progress

    if generator is None:
        return jsonify({"error": "No model loaded"}), 400

    data = request.json
    image_data = data.get('image')
    prompt = data.get('prompt', '')
    negative_prompt = data.get('negative_prompt', '')
    strength = data.get('strength', 0.75)
    steps = data.get('steps', 30)
    cfg_scale = data.get('cfg_scale', 7.5)
    seed = data.get('seed', -1)

    if not image_data or not prompt:
        return jsonify({"error": "Image and prompt are required"}), 400

    try:
        from PIL import Image
        import io

        # Decode base64 image
        image_bytes = base64.b64decode(image_data)
        init_image = Image.open(io.BytesIO(image_bytes)).convert('RGB')

        generation_progress = {"status": "generating", "step": 0, "total": steps}

        def progress_callback(step, timestep, latents):
            global generation_progress
            generation_progress = {"status": "generating", "step": step, "total": steps}

        result_image = generator.img2img(
            image=init_image,
            prompt=prompt,
            negative_prompt=negative_prompt,
            strength=strength,
            num_inference_steps=steps,
            guidance_scale=cfg_scale,
            seed=seed,
            callback=progress_callback
        )

        # Convert to base64
        buffered = BytesIO()
        result_image.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()

        generation_progress = {"status": "completed", "step": steps, "total": steps}

        return jsonify({
            "status": "success",
            "image": img_str,
            "seed": seed
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        generation_progress = {"status": "error", "error": str(e)}
        return jsonify({"error": str(e)}), 500


@app.route('/api/inpaint', methods=['POST'])
def inpaint():
    """Inpainting generation"""
    global generator, generation_progress

    if generator is None:
        return jsonify({"error": "No model loaded"}), 400

    data = request.json
    image_data = data.get('image')
    mask_data = data.get('mask')
    prompt = data.get('prompt', '')
    negative_prompt = data.get('negative_prompt', '')
    steps = data.get('steps', 30)
    cfg_scale = data.get('cfg_scale', 7.5)
    seed = data.get('seed', -1)

    if not image_data or not mask_data or not prompt:
        return jsonify({"error": "Image, mask and prompt are required"}), 400

    try:
        from PIL import Image
        import io

        # Decode base64 images
        image_bytes = base64.b64decode(image_data)
        init_image = Image.open(io.BytesIO(image_bytes)).convert('RGB')

        mask_bytes = base64.b64decode(mask_data)
        mask_image = Image.open(io.BytesIO(mask_bytes)).convert('L')

        generation_progress = {"status": "generating", "step": 0, "total": steps}

        def progress_callback(step, timestep, latents):
            global generation_progress
            generation_progress = {"status": "generating", "step": step, "total": steps}

        result_image = generator.inpaint(
            image=init_image,
            mask=mask_image,
            prompt=prompt,
            negative_prompt=negative_prompt,
            num_inference_steps=steps,
            guidance_scale=cfg_scale,
            seed=seed,
            callback=progress_callback
        )

        # Convert to base64
        buffered = BytesIO()
        result_image.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()

        generation_progress = {"status": "completed", "step": steps, "total": steps}

        return jsonify({
            "status": "success",
            "image": img_str,
            "seed": seed
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        generation_progress = {"status": "error", "error": str(e)}
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate/status', methods=['GET'])
def generation_status():
    """Get generation progress status"""
    return jsonify(generation_progress)

@app.route('/api/system/check', methods=['GET'])
def system_check():
    """Check system capabilities"""
    result = {
        "python_version": sys.version,
        "cuda_available": False,
        "gpu_name": None,
        "dependencies_installed": False
    }

    try:
        import torch
        result["cuda_available"] = torch.cuda.is_available()
        if result["cuda_available"]:
            result["gpu_name"] = torch.cuda.get_device_name(0)
        result["dependencies_installed"] = True
    except ImportError:
        pass

    return jsonify(result)


# Training state
training_process = None
training_should_stop = False

@app.route('/api/training/start', methods=['POST'])
def start_training():
    """Start LoRA training"""
    global training_process, training_should_stop
    import subprocess

    data = request.json
    dataset_path = data.get('dataset_path')
    output_name = data.get('output_name')
    trigger_word = data.get('trigger_word')
    epochs = data.get('epochs', 10)
    batch_size = data.get('batchSize', 1)
    learning_rate = data.get('learningRate', 1e-4)
    resolution = data.get('resolution', 512)
    network_dim = data.get('networkDim', 32)
    repeats = data.get('repeats', 10)

    if not all([dataset_path, output_name, trigger_word]):
        return jsonify({"error": "Missing required parameters"}), 400

    if not os.path.exists(dataset_path):
        return jsonify({"error": f"Dataset path not found: {dataset_path}"}), 400

    # Reset training state
    training_should_stop = False
    state_file = os.path.join(os.path.dirname(__file__), 'training_state.json')
    with open(state_file, 'w') as f:
        json.dump({"status": "starting", "step": 0, "total": 0}, f)

    # Start training in subprocess
    train_script = os.path.join(os.path.dirname(__file__), 'train_lora.py')
    cmd = [
        sys.executable, train_script,
        '--dataset', dataset_path,
        '--output', output_name,
        '--trigger', trigger_word,
        '--epochs', str(epochs),
        '--batch-size', str(batch_size),
        '--lr', str(learning_rate),
        '--resolution', str(resolution),
        '--network-dim', str(network_dim),
        '--repeats', str(repeats)
    ]

    training_process = subprocess.Popen(cmd)

    return jsonify({"status": "started"})

@app.route('/api/training/status', methods=['GET'])
def training_status():
    """Get training status"""
    state_file = os.path.join(os.path.dirname(__file__), 'training_state.json')
    if os.path.exists(state_file):
        with open(state_file, 'r') as f:
            return jsonify(json.load(f))
    return jsonify({"status": "idle"})

@app.route('/api/training/stop', methods=['POST'])
def stop_training():
    """Stop training"""
    global training_process, training_should_stop
    training_should_stop = True
    if training_process:
        training_process.terminate()
        training_process = None
    return jsonify({"status": "stopped"})

@app.route('/api/loras', methods=['GET'])
def list_loras():
    """List available LoRA files"""
    loras_dir = os.path.join(os.path.dirname(__file__), 'loras')
    loras = []

    if os.path.exists(loras_dir):
        for item in os.listdir(loras_dir):
            item_path = os.path.join(loras_dir, item)
            if item.endswith('.safetensors'):
                size = os.path.getsize(item_path)
                loras.append({
                    "name": item.replace('.safetensors', ''),
                    "path": item_path,
                    "size": format_size(size)
                })
            elif os.path.isdir(item_path):
                size = get_folder_size(item_path)
                loras.append({
                    "name": item,
                    "path": item_path,
                    "size": format_size(size)
                })

    return jsonify(loras)




@app.route('/api/browse/folder', methods=['POST'])
def browse_folder():
    """Open folder picker dialog"""
    try:
        import tkinter as tk
        from tkinter import filedialog

        root = tk.Tk()
        root.withdraw()
        root.attributes('-topmost', True)
        root.focus_force()

        folder_path = filedialog.askdirectory(
            title='Select folder with training images',
            parent=root
        )

        root.destroy()

        if folder_path:
            image_count = 0
            for f in os.listdir(folder_path):
                if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                    image_count += 1

            return jsonify({
                'path': folder_path,
                'image_count': image_count
            })

        return jsonify({'path': None})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=False)
