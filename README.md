# UISD - UI for Stable Diffusion

A local web interface for generating images using Stable Diffusion models.

---

## 🇺🇦 Українська інструкція

### Системні вимоги

- **Windows 10/11** (64-bit)
- **Python 3.10 або 3.11** (рекомендовано 3.10)
- **8 GB RAM** мінімум (16 GB рекомендовано)
- **GPU NVIDIA з 4+ GB VRAM** (для швидкої генерації)
  - Або CPU (повільніше, але працює)

### Необхідні компоненти

#### 1. Python 3.10
Завантажити: https://www.python.org/downloads/release/python-31011/
- Обрати "Windows installer (64-bit)"
- При встановленні обов'язково поставити галочку **"Add Python to PATH"**

#### 2. CUDA Toolkit (для GPU NVIDIA)
Завантажити: https://developer.nvidia.com/cuda-downloads
- Обрати Windows → x86_64 → 11 або 12 → exe (local)
- Це дозволить використовувати GPU для швидкої генерації

#### 3. Git (опціонально, для клонування репозиторіїв)
Завантажити: https://git-scm.com/download/win

### Встановлення

1. **Розпакуйте архів** у будь-яку папку (наприклад, `C:\UISD`)

2. **Відкрийте командний рядок (CMD)** як адміністратор:
   - Натисніть Win + R
   - Введіть `cmd`
   - Натисніть Ctrl + Shift + Enter

3. **Перейдіть у папку з програмою:**
   ```
   cd C:\UISD
   ```

4. **Встановіть Python залежності:**

   **Для GPU (NVIDIA):**
   ```
   pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
   pip install flask flask-cors diffusers transformers accelerate safetensors pillow
   ```

   **Для CPU (без GPU):**
   ```
   pip install torch torchvision torchaudio
   pip install flask flask-cors diffusers transformers accelerate safetensors pillow
   ```

5. **Створіть папку для моделей:**
   ```
   mkdir models
   ```

### Завантаження моделей

Моделі можна завантажити з **Civitai**: https://civitai.com/

**Рекомендовані моделі для початківців:**

| Модель | Тип | VRAM | Посилання |
|--------|-----|------|-----------|
| Realistic Vision V6 | SD 1.5 | 4-6 GB | https://civitai.com/models/4201 |
| DreamShaper V8 | SD 1.5 | 4-6 GB | https://civitai.com/models/4384 |
| Juggernaut XL | SDXL | 8-12 GB | https://civitai.com/models/133005 |

**Як завантажити:**
1. Перейдіть за посиланням
2. Натисніть кнопку "Download"
3. Оберіть формат **.safetensors**
4. Помістіть файл у папку `models`

### Запуск

1. **Запустіть сервер** - двічі клікніть на `start.bat`

   Або вручну:
   ```
   python python/server.py
   ```

2. **Відкрийте браузер** і перейдіть за адресою:
   ```
   http://127.0.0.1:5000
   ```

   Або відкрийте файл `dist/index.html`

### Використання

1. **Вкладка "Моделі"** - вкажіть папку з моделями та оновіть список
2. **Вкладка "Генерація"** - оберіть модель, введіть промпт та генеруйте
3. **Вкладка "Інструкція"** - детальний опис всіх функцій

### Вирішення проблем

**"CUDA out of memory"**
- Зменшіть роздільність (512x512 замість 1024x1024)
- Використовуйте SD 1.5 моделі замість SDXL
- Закрийте інші програми що використовують GPU

**"torch not compiled with CUDA"**
- Перевстановіть PyTorch з підтримкою CUDA:
  ```
  pip uninstall torch
  pip install torch --index-url https://download.pytorch.org/whl/cu121
  ```

**Сервер не запускається**
- Перевірте чи встановлено Python: `python --version`
- Перевірте чи встановлено залежності: `pip list`

---

## 🇬🇧 English Instructions

### System Requirements

- **Windows 10/11** (64-bit)
- **Python 3.10 or 3.11** (3.10 recommended)
- **8 GB RAM** minimum (16 GB recommended)
- **NVIDIA GPU with 4+ GB VRAM** (for fast generation)
  - Or CPU (slower, but works)

### Required Components

#### 1. Python 3.10
Download: https://www.python.org/downloads/release/python-31011/
- Choose "Windows installer (64-bit)"
- During installation, check **"Add Python to PATH"**

#### 2. CUDA Toolkit (for NVIDIA GPU)
Download: https://developer.nvidia.com/cuda-downloads
- Select Windows → x86_64 → 11 or 12 → exe (local)
- This enables GPU acceleration for fast generation

#### 3. Git (optional, for cloning repositories)
Download: https://git-scm.com/download/win

### Installation

1. **Extract the archive** to any folder (e.g., `C:\UISD`)

2. **Open Command Prompt (CMD)** as administrator:
   - Press Win + R
   - Type `cmd`
   - Press Ctrl + Shift + Enter

3. **Navigate to the program folder:**
   ```
   cd C:\UISD
   ```

4. **Install Python dependencies:**

   **For GPU (NVIDIA):**
   ```
   pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
   pip install flask flask-cors diffusers transformers accelerate safetensors pillow
   ```

   **For CPU (no GPU):**
   ```
   pip install torch torchvision torchaudio
   pip install flask flask-cors diffusers transformers accelerate safetensors pillow
   ```

5. **Create models folder:**
   ```
   mkdir models
   ```

### Downloading Models

Models can be downloaded from **Civitai**: https://civitai.com/

**Recommended models for beginners:**

| Model | Type | VRAM | Link |
|-------|------|------|------|
| Realistic Vision V6 | SD 1.5 | 4-6 GB | https://civitai.com/models/4201 |
| DreamShaper V8 | SD 1.5 | 4-6 GB | https://civitai.com/models/4384 |
| Juggernaut XL | SDXL | 8-12 GB | https://civitai.com/models/133005 |

**How to download:**
1. Go to the link
2. Click "Download" button
3. Choose **.safetensors** format
4. Place the file in the `models` folder

### Running

1. **Start the server** - double-click `start.bat`

   Or manually:
   ```
   python python/server.py
   ```

2. **Open browser** and go to:
   ```
   http://127.0.0.1:5000
   ```

   Or open the file `dist/index.html`

### Usage

1. **"Models" tab** - specify the models folder and refresh the list
2. **"Generate" tab** - select a model, enter a prompt and generate
3. **"Help" tab** - detailed description of all features

### Troubleshooting

**"CUDA out of memory"**
- Reduce resolution (512x512 instead of 1024x1024)
- Use SD 1.5 models instead of SDXL
- Close other programs using GPU

**"torch not compiled with CUDA"**
- Reinstall PyTorch with CUDA support:
  ```
  pip uninstall torch
  pip install torch --index-url https://download.pytorch.org/whl/cu121
  ```

**Server doesn't start**
- Check if Python is installed: `python --version`
- Check if dependencies are installed: `pip list`

---

## Features / Функції

- **Text-to-Image** - Generate images from text prompts
- **Img2Img** - Transform existing images
- **Inpainting** - Edit specific areas of images
- **LoRA Training** - Train custom styles
- **Gallery** - Save and manage generated images
- **Multi-language** - Ukrainian and English interface
- **Dark/Light themes** - Choose your preferred theme

---

## License / Ліцензія

MIT License - Free for personal and commercial use.

## Support / Підтримка

If you have questions or issues, check the "Help" tab in the application.

Якщо у вас є питання або проблеми, перегляньте вкладку "Інструкція" в додатку.
