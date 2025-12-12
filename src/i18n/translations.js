export const translations = {
  ua: {
    // Tabs
    tabs: {
      generate: 'Генерація',
      gallery: 'Галерея',
      img2img: 'Img2Img',
      inpaint: 'Inpainting',
      training: 'Тренування',
      models: 'Моделі',
      setup: 'Налаштування',
      help: 'Інструкція'
    },

    // Generate tab
    generate: {
      selectModel: 'Модель:',
      selectModelPlaceholder: '-- Оберіть модель --',
      modelActive: '(активна)',
      loading: 'Завантаження...',
      prompt: 'Промпт',
      promptPlaceholder: 'Опишіть зображення, яке хочете створити...',
      negativePrompt: 'Негативний промпт',
      negativePromptHint: 'необов\'язково',
      negativePromptPlaceholder: 'Що не повинно бути на зображенні...',
      suggestions: 'Швидкі доповнення:',
      settings: 'Налаштування зображення',
      resolution: 'Роздільна здатність',
      steps: 'Кроки',
      stepsHint: 'більше = якісніше',
      cfgScale: 'CFG Scale',
      cfgScaleHint: 'точність до промпту',
      format: 'Формат збереження',
      generateButton: 'Згенерувати зображення',
      generating: 'Генерація...',
      placeholder: 'Тут з\'явиться згенероване зображення',
      save: 'Зберегти',
      loadModelFirst: 'Спочатку завантажте модель',
      enterPrompt: 'Введіть промпт',
      seed: 'Seed',
      seedHint: '-1 = випадковий',
      randomSeed: 'Випадковий',
      generateSeed: 'Згенерувати seed',
      clearSeed: 'Очистити seed',
      batchSize: 'Кількість зображень'
    },

    // Models tab
    models: {
      title: 'Моделі',
      modelsDir: 'Папка з моделями:',
      modelsDirPlaceholder: 'Оберіть папку з моделями...',
      selectFolder: 'Обрати папку',
      refresh: 'Оновити список',
      dirHint: 'Завантажте моделі з Civitai та помістіть їх у цю папку. Додаток автоматично знайде .safetensors файли.',
      filterAll: 'Всі',
      filterDownloaded: 'Завантажені',
      found: 'Знайдено',
      notFound: 'Не знайдено в папці',
      downloadFromCivitai: 'Завантажити з Civitai',
      activate: 'Активувати',
      delete: 'Видалити',
      active: 'Активна',
      confirmDelete: 'Ви впевнені, що хочете видалити цю модель?',
      howToDownload: 'Як завантажити моделі?',
      step1: 'Натисніть "Завантажити з Civitai" біля потрібної моделі',
      step2: 'На сайті Civitai оберіть версію та натисніть Download (оберіть .safetensors формат)',
      step3: 'Перемістіть завантажений файл у папку моделей',
      step4: 'Натисніть ↻ щоб оновити список',
      recommendations: 'Рекомендації:',
      sd15Hint: 'SD 1.5 моделі - швидші, потребують менше VRAM (~4-6GB)',
      sdxlHint: 'SDXL моделі - краща якість, потребують більше VRAM (~8-12GB)',
      safetensorsHint: 'Завантажуйте .safetensors формат - він безпечніший та швидший',
      folderCreated: 'Папку для моделі створено',
      downloadInstructions: 'Завантажте .safetensors файл з Civitai та помістіть його в цю папку'
    },

    // Setup tab
    setup: {
      title: 'Налаштування системи',
      systemStatus: 'Статус системи',
      pythonDeps: 'Python залежності:',
      installed: 'Встановлено',
      notInstalled: 'Не встановлено',
      cuda: 'CUDA (GPU):',
      available: 'Доступно',
      notAvailable: 'Не доступно (CPU mode)',
      gpu: 'GPU:',
      pythonVersion: 'Python версія:',
      unknown: 'Невідомо',
      refreshStatus: 'Оновити статус',
      installDeps: 'Встановлення залежностей',
      installDesc: 'Натисніть кнопку нижче, щоб встановити всі необхідні Python бібліотеки (PyTorch, Diffusers, Flask та інші).',
      installButton: 'Встановити залежності',
      installing: 'Встановлення...',
      manualInstall: 'Ручне встановлення',
      manualDesc: 'Якщо автоматичне встановлення не працює, виконайте ці команди:',
      cpuNote: 'Для CPU-only версії (без GPU):'
    },

    // Footer
    footer: {
      gpuMode: 'GPU:',
      cpuMode: 'CPU Mode'
    },

    
    
    
    // Training
    training: {
      title: 'Тренування LoRA',
      description: 'Навчіть власну LoRA модель на своїх зображеннях. Потрібно мінімум 10-50 фото.',
      datasetPath: 'Папка з зображеннями',
      datasetPlaceholder: 'C:/шлях/до/папки/з/фото',
      datasetHint: 'Папка з вашими фото для навчання (JPG, PNG)',
      outputName: 'Назва LoRA',
      outputPlaceholder: 'my_style',
      triggerWord: 'Тригер слово',
      triggerPlaceholder: 'mystyle',
      triggerHint: 'Унікальне слово для активації стилю в промпті',
      epochs: 'Епохи',
      repeats: 'Повторення',
      repeatsHint: 'Скільки разів повторювати кожне фото',
      resolution: 'Роздільна здатність',
      networkDim: 'Network Dim (ранг)',
      networkDimHint: 'Більше = краща якість, але більший файл',
      learningRate: 'Learning Rate',
      startTraining: 'Почати тренування',
      stopTraining: 'Зупинити',
      step: 'Крок',
      loss: 'Loss',
      logs: 'Логи',
      noLogs: "Логи з'являться тут...",
      availableLoras: 'Доступні LoRA',
      fillRequired: "Заповніть всі обов'язкові поля",
      starting: 'Запуск тренування...',
      completed: 'Тренування завершено!',
      stopped: 'Тренування зупинено',
      error: 'Помилка'
    },

    // Img2Img
    img2img: {
      sourceImage: 'Вихідне зображення',
      uploadHint: 'Натисніть для завантаження',
      dragDrop: 'або перетягніть файл сюди',
      strength: 'Сила трансформації',
      strengthHint: 'більше = більше змін',
      promptPlaceholder: 'Опишіть як модифікувати зображення...',
      transform: 'Трансформувати'
    },

    // Inpainting
    inpaint: {
      canvas: 'Полотно',
      clearMask: 'Очистити маску',
      clearAll: 'Очистити все',
      uploadHint: 'Завантажте зображення для редагування',
      brushSize: 'Розмір пензля',
      hint: 'Намалюйте білим на області, яку хочете змінити',
      fillPrompt: 'Що згенерувати',
      promptPlaceholder: 'Опишіть що має бути в замальованій області...',
      regenerate: 'Перегенерувати область'
    },

    // Gallery
    gallery: {
      title: 'Галерея',
      empty: 'Поки що немає збережених зображень',
      gridView: 'Сітка',
      listView: 'Список',
      delete: 'Видалити',
      reuse: 'Використати налаштування',
      confirmDelete: 'Видалити це зображення?',
      prompt: 'Промпт',
      negativePrompt: 'Негативний промпт',
      size: 'Розмір',
      steps: 'Кроки',
      cfgScale: 'CFG Scale',
      seed: 'Seed',
      model: 'Модель',
      date: 'Дата',
      reuseSettings: 'Використати налаштування',
      save: 'Зберегти'
    },

    
    
    // Statistics
    stats: {
      title: 'Статистика',
      totalImages: 'Всього зображень',
      totalGpuTime: 'Час роботи GPU',
      avgTime: 'Середній час',
      sessionImages: 'За сесію',
      lastGenTime: 'Остання генерація',
      fastestGen: 'Найшвидша',
      slowestGen: 'Найповільніша',
      reset: 'Скинути статистику',
      seconds: 'с',
      minutes: 'хв',
      hours: 'год'
    },

    // Errors
    errors: {
      connectionError: 'Помилка з\'єднання з сервером',
      modelLoadError: 'Помилка завантаження моделі',
      generationError: 'Помилка генерації'
    },

    // Model descriptions
    modelDescriptions: {
      realistic_vision_v6: 'Найкраща модель для реалістичних фото людей та портретів',
      dreamshaper_v8: 'Універсальна модель для різних стилів - від реалізму до фантастики',
      deliberate_v2: 'Детальні ілюстрації та художні зображення',
      majicmix_realistic: 'Азійські обличчя, реалістичні портрети',
      epicrealism: 'Фотореалістичні зображення високої якості',
      cyberrealistic: 'Реалістичні портрети з кінематографічним стилем',
      absolutereality: 'Максимально реалістичні фотографії',
      revanimated: '2.5D аніме та напів-реалістичний стиль',
      ghostmix: 'Аніме стиль з гарною деталізацією',
      meinamix: 'Якісний аніме стиль',
      sdxl_base: 'Офіційна базова SDXL модель від Stability AI (1024x1024)',
      juggernaut_xl: 'Топова SDXL модель для фотореалізму',
      dreamshaperxl: 'SDXL версія популярної DreamShaper',
      realvisxl: 'SDXL модель для реалістичних фото'
    }
  },

  en: {
    // Tabs
    tabs: {
      generate: 'Generate',
      gallery: 'Gallery',
      img2img: 'Img2Img',
      inpaint: 'Inpainting',
      training: 'Training',
      models: 'Models',
      setup: 'Setup',
      help: 'Help'
    },

    // Generate tab
    generate: {
      selectModel: 'Model:',
      selectModelPlaceholder: '-- Select model --',
      modelActive: '(active)',
      loading: 'Loading...',
      prompt: 'Prompt',
      promptPlaceholder: 'Describe the image you want to create...',
      negativePrompt: 'Negative prompt',
      negativePromptHint: 'optional',
      negativePromptPlaceholder: 'What should not be in the image...',
      suggestions: 'Quick additions:',
      settings: 'Image Settings',
      resolution: 'Resolution',
      steps: 'Steps',
      stepsHint: 'more = better quality',
      cfgScale: 'CFG Scale',
      cfgScaleHint: 'prompt adherence',
      format: 'Save format',
      generateButton: 'Generate Image',
      generating: 'Generating...',
      placeholder: 'Generated image will appear here',
      save: 'Save',
      loadModelFirst: 'Load a model first',
      enterPrompt: 'Enter a prompt',
      seed: 'Seed',
      seedHint: '-1 = random',
      randomSeed: 'Random',
      generateSeed: 'Generate seed',
      clearSeed: 'Clear seed',
      batchSize: 'Batch size'
    },

    // Models tab
    models: {
      title: 'Models',
      modelsDir: 'Models folder:',
      modelsDirPlaceholder: 'Select models folder...',
      selectFolder: 'Browse',
      refresh: 'Refresh list',
      dirHint: 'Download models from Civitai and place them in this folder. The app will automatically find .safetensors files.',
      filterAll: 'All',
      filterDownloaded: 'Downloaded',
      found: 'Found',
      notFound: 'Not found in folder',
      downloadFromCivitai: 'Download from Civitai',
      activate: 'Activate',
      delete: 'Delete',
      active: 'Active',
      confirmDelete: 'Are you sure you want to delete this model?',
      howToDownload: 'How to download models?',
      step1: 'Click "Download from Civitai" next to the model you need',
      step2: 'On Civitai website, select version and click Download (choose .safetensors format)',
      step3: 'Move the downloaded file to the models folder',
      step4: 'Click ↻ to refresh the list',
      recommendations: 'Recommendations:',
      sd15Hint: 'SD 1.5 models - faster, require less VRAM (~4-6GB)',
      sdxlHint: 'SDXL models - better quality, require more VRAM (~8-12GB)',
      safetensorsHint: 'Download .safetensors format - it\'s safer and faster'
    },

    // Setup tab
    setup: {
      title: 'System Setup',
      systemStatus: 'System Status',
      pythonDeps: 'Python dependencies:',
      installed: 'Installed',
      notInstalled: 'Not installed',
      cuda: 'CUDA (GPU):',
      available: 'Available',
      notAvailable: 'Not available (CPU mode)',
      gpu: 'GPU:',
      pythonVersion: 'Python version:',
      unknown: 'Unknown',
      refreshStatus: 'Refresh status',
      installDeps: 'Install Dependencies',
      installDesc: 'Click the button below to install all required Python libraries (PyTorch, Diffusers, Flask and others).',
      installButton: 'Install dependencies',
      installing: 'Installing...',
      manualInstall: 'Manual Installation',
      manualDesc: 'If automatic installation doesn\'t work, run these commands:',
      cpuNote: 'For CPU-only version (without GPU):'
    },

    // Footer
    footer: {
      gpuMode: 'GPU:',
      cpuMode: 'CPU Mode'
    },

    
    
    
    // Training
    training: {
      title: 'LoRA Training',
      description: 'Train your own LoRA model on your images. Requires minimum 10-50 photos.',
      datasetPath: 'Images folder',
      datasetPlaceholder: 'C:/path/to/photos/folder',
      datasetHint: 'Folder with your training photos (JPG, PNG)',
      outputName: 'LoRA name',
      outputPlaceholder: 'my_style',
      triggerWord: 'Trigger word',
      triggerPlaceholder: 'mystyle',
      triggerHint: 'Unique word to activate the style in prompt',
      epochs: 'Epochs',
      repeats: 'Repeats',
      repeatsHint: 'How many times to repeat each photo',
      resolution: 'Resolution',
      networkDim: 'Network Dim (rank)',
      networkDimHint: 'Higher = better quality, but larger file',
      learningRate: 'Learning Rate',
      startTraining: 'Start Training',
      stopTraining: 'Stop',
      step: 'Step',
      loss: 'Loss',
      logs: 'Logs',
      noLogs: 'Logs will appear here...',
      availableLoras: 'Available LoRAs',
      fillRequired: 'Fill all required fields',
      starting: 'Starting training...',
      completed: 'Training completed!',
      stopped: 'Training stopped',
      error: 'Error'
    },

    // Img2Img
    img2img: {
      sourceImage: 'Source Image',
      uploadHint: 'Click to upload',
      dragDrop: 'or drag and drop here',
      strength: 'Transformation strength',
      strengthHint: 'higher = more changes',
      promptPlaceholder: 'Describe how to modify the image...',
      transform: 'Transform'
    },

    // Inpainting
    inpaint: {
      canvas: 'Canvas',
      clearMask: 'Clear mask',
      clearAll: 'Clear all',
      uploadHint: 'Upload an image to edit',
      brushSize: 'Brush size',
      hint: 'Paint white on the area you want to change',
      fillPrompt: 'What to generate',
      promptPlaceholder: 'Describe what should be in the painted area...',
      regenerate: 'Regenerate area'
    },

    // Gallery
    gallery: {
      title: 'Gallery',
      empty: 'No saved images yet',
      gridView: 'Grid view',
      listView: 'List view',
      delete: 'Delete',
      reuse: 'Reuse settings',
      confirmDelete: 'Delete this image?',
      prompt: 'Prompt',
      negativePrompt: 'Negative prompt',
      size: 'Size',
      steps: 'Steps',
      cfgScale: 'CFG Scale',
      seed: 'Seed',
      model: 'Model',
      date: 'Date',
      reuseSettings: 'Reuse settings',
      save: 'Save'
    },

    
    // Statistics
    stats: {
      title: 'Statistics',
      totalImages: 'Total images',
      totalGpuTime: 'GPU time',
      avgTime: 'Average time',
      sessionImages: 'This session',
      lastGenTime: 'Last generation',
      fastestGen: 'Fastest',
      slowestGen: 'Slowest',
      reset: 'Reset statistics',
      seconds: 's',
      minutes: 'm',
      hours: 'h'
    },

    // Help Guide
    help: {
      title: 'User Guide',
      gettingStarted: 'Getting Started',
      step1: 'Go to the "Models" tab and download a model from Civitai',
      step2: 'Place the downloaded .safetensors file in the models folder',
      step3: 'On the "Generate" tab, select and activate the model',
      step4: 'Enter a prompt and click "Generate"',

      generationTitle: 'Image Generation',
      promptTips: 'Prompt Tips',
      promptTip1: 'Start with the main subject: "portrait of a woman", "landscape with mountains"',
      promptTip2: 'Add style: "oil painting", "photorealistic", "anime style"',
      promptTip3: 'Specify quality: "masterpiece", "best quality", "highly detailed"',
      promptTip4: 'Describe lighting: "soft lighting", "golden hour", "studio lighting"',

      negativePromptTitle: 'Negative Prompt',
      negativePromptDesc: 'Specify what should NOT be in the image. Default negative prompt already includes: low quality, bad anatomy, blurry, etc.',

      parametersTitle: 'Generation Parameters',
      steps: 'Steps',
      stepsDesc: 'Number of generation iterations. More steps = better quality, but slower.',
      stepsFast: 'fast, less detail',
      stepsBalanced: 'balance of quality and speed',
      stepsQuality: 'maximum quality',

      cfgDesc: 'How closely the model follows the prompt.',
      cfgCreative: 'creative freedom, may ignore prompt',
      cfgBalanced: 'optimal balance',
      cfgStrict: 'strictly follows prompt, may be oversaturated',

      seedDesc: 'Seed determines "randomness". Same seed with same settings = identical image. -1 = random seed each time.',

      img2imgTitle: 'Img2Img - Image Transformation',
      img2imgDesc: 'Upload a photo and modify it using a prompt. For example, change style, add details, or convert photo to art.',

      strengthTitle: 'Transformation Strength',
      strengthDesc: 'IMPORTANT! This parameter determines how much the original image will change:',
      strengthLow: 'Minimal changes - preserves original almost completely',
      strengthMedium: 'Moderate changes - preserves composition and main elements',
      strengthHigh: 'Significant changes - preserves only general structure',
      strengthMax: 'Maximum changes - almost complete regeneration',

      tipTitle: 'Tip:',
      img2imgTip: 'Start with a low value (0.3-0.4) and gradually increase until you get the desired result.',

      inpaintTitle: 'Inpainting - Region Editing',
      inpaintDesc: 'Draw a mask on the part of the image you want to change and describe what should be there.',
      inpaintStep1: 'Upload an image',
      inpaintStep2: 'Draw with white brush on the area to change',
      inpaintStep3: 'Describe in the prompt what should be in that area',
      inpaintStep4: 'Click "Regenerate area"',
      inpaintTip: 'Make the mask slightly larger than the area of change for better blending.',

      loraTitle: 'LoRA - Training Custom Models',
      loraDesc: 'LoRA allows you to train a model on your images to create a specific style or character.',
      loraRequirements: 'Requirements:',
      loraReq1: 'Minimum 10-50 quality images (better 20-30)',
      loraReq2: 'Images should be the same size or will be cropped',
      loraReq3: 'GPU with at least 8GB VRAM for training',

      loraParams: 'Training Parameters:',
      loraEpochs: 'Epochs',
      loraEpochsDesc: 'Number of full passes through the dataset. 10-20 is usually enough.',
      loraRepeats: 'Repeats',
      loraRepeatsDesc: 'How many times to repeat each image per epoch. Increase for small datasets.',
      loraDimDesc: 'LoRA size. 32-64 for styles, 64-128 for characters.',
      loraTip: 'After training, LoRA will appear in the list. Use trigger word in prompt to activate.',

      modelsTitle: 'Models',
      sd15Desc: 'Faster, require less VRAM (4-6GB). Recommended resolution: 512x512.',
      sdxlDesc: 'Better quality, require more VRAM (8-12GB). Recommended resolution: 1024x1024.',
      modelsTip: 'For beginners we recommend Realistic Vision (realism) or DreamShaper (universal).'
    },

    // Errors
    errors: {
      connectionError: 'Server connection error',
      modelLoadError: 'Model loading error',
      generationError: 'Generation error'
    },

    // Model descriptions
    modelDescriptions: {
      realistic_vision_v6: 'Best model for realistic photos of people and portraits',
      dreamshaper_v8: 'Universal model for various styles - from realism to fantasy',
      deliberate_v2: 'Detailed illustrations and artistic images',
      majicmix_realistic: 'Asian faces, realistic portraits',
      epicrealism: 'High quality photorealistic images',
      cyberrealistic: 'Realistic portraits with cinematic style',
      absolutereality: 'Maximum realistic photographs',
      revanimated: '2.5D anime and semi-realistic style',
      ghostmix: 'Anime style with good detail',
      meinamix: 'Quality anime style',
      sdxl_base: 'Official base SDXL model from Stability AI (1024x1024)',
      juggernaut_xl: 'Top SDXL model for photorealism',
      dreamshaperxl: 'SDXL version of popular DreamShaper',
      realvisxl: 'SDXL model for realistic photos'
    }
  }
}
