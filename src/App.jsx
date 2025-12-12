import { useState, useEffect } from 'react'
import ModelSelector from './components/ModelSelector'
import ImageSettings from './components/ImageSettings'
import PromptInput from './components/PromptInput'
import GenerateButton from './components/GenerateButton'
import ImageDisplay from './components/ImageDisplay'
import SetupPanel from './components/SetupPanel'
import Gallery from './components/Gallery'
import Img2Img from './components/Img2Img'
import Inpainting from './components/Inpainting'
import LoraTraining from './components/LoraTraining'
import HelpGuide from './components/HelpGuide'
import Statistics from './components/Statistics'
import LanguageSwitcher from './components/LanguageSwitcher'
import ThemeSwitcher from './components/ThemeSwitcher'
import { useLanguage } from './i18n/LanguageContext'
import logo from './assets/logo.svg'

const API_URL = 'http://127.0.0.1:5000/api'

function App() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState('generate')
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState(null)
  const [loadedModel, setLoadedModel] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('(worst quality, low quality:1.4), (bad anatomy, bad hands, missing fingers, extra fingers:1.4), blurry, ugly, deformed, disfigured, watermark, text, signature')
  const [settings, setSettings] = useState({
    width: 512,
    height: 512,
    steps: 35,
    cfgScale: 7,
    format: 'png',
    seed: -1,
    batchSize: 1
  })
  const [generatedImages, setGeneratedImages] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [currentBatchIndex, setCurrentBatchIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [systemStatus, setSystemStatus] = useState(null)
  const [gallery, setGallery] = useState(() => {
    const saved = localStorage.getItem('uisd-gallery')
    return saved ? JSON.parse(saved) : []
  })
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('uisd-stats')
    return saved ? JSON.parse(saved) : {
      totalImages: 0,
      totalGpuTime: 0,
      sessionImages: 0,
      lastGenerationTime: null,
      fastestGeneration: null,
      slowestGeneration: null
    }
  })

  useEffect(() => {
    localStorage.setItem('uisd-gallery', JSON.stringify(gallery))
  }, [gallery])

  useEffect(() => {
    localStorage.setItem('uisd-stats', JSON.stringify(stats))
  }, [stats])

  useEffect(() => {
    fetchModels()
    checkSystem()
  }, [])

  const checkSystem = async () => {
    try {
      const response = await fetch(`${API_URL}/system/check`)
      if (response.ok) {
        const data = await response.json()
        setSystemStatus(data)
      }
    } catch (err) {
      setSystemStatus({ dependencies_installed: false })
    }
  }

  const fetchModels = async () => {
    try {
      const response = await fetch(`${API_URL}/models`)
      if (response.ok) {
        const data = await response.json()
        setModels(data)
      }
    } catch (err) {
      console.error('Failed to fetch models:', err)
    }
  }

  const loadModel = async (modelId) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_URL}/models/load`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_id: modelId })
      })
      if (response.ok) {
        setLoadedModel(modelId)
        setSelectedModel(modelId)
      } else {
        const data = await response.json()
        setError(data.error || t('errors.modelLoadError'))
      }
    } catch (err) {
      setError(t('errors.connectionError'))
    } finally {
      setIsLoading(false)
    }
  }

  const updateStats = (generationTime) => {
    setStats(prev => ({
      ...prev,
      totalImages: prev.totalImages + 1,
      totalGpuTime: prev.totalGpuTime + generationTime,
      sessionImages: prev.sessionImages + 1,
      lastGenerationTime: generationTime,
      fastestGeneration: prev.fastestGeneration === null ? generationTime : Math.min(prev.fastestGeneration, generationTime),
      slowestGeneration: prev.slowestGeneration === null ? generationTime : Math.max(prev.slowestGeneration, generationTime)
    }))
  }

  const resetStats = () => {
    const emptyStats = {
      totalImages: 0,
      totalGpuTime: 0,
      sessionImages: 0,
      lastGenerationTime: null,
      fastestGeneration: null,
      slowestGeneration: null
    }
    setStats(emptyStats)
  }

  const generateImage = async () => {
    if (!loadedModel) {
      setError(t('generate.loadModelFirst'))
      return
    }
    if (!prompt.trim()) {
      setError(t('generate.enterPrompt'))
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)
    setCurrentBatchIndex(0)
    setError(null)
    setGeneratedImages([])

    const batchCount = settings.batchSize

    for (let i = 0; i < batchCount; i++) {
      setCurrentBatchIndex(i + 1)
      const startTime = Date.now()

      try {
        const pollProgress = setInterval(async () => {
          try {
            const statusResponse = await fetch(`${API_URL}/generate/status`)
            const status = await statusResponse.json()
            if (status.total > 0) {
              const batchProgress = (i / batchCount) * 100
              const stepProgress = (status.step / status.total) * (100 / batchCount)
              setGenerationProgress(batchProgress + stepProgress)
            }
          } catch (err) {}
        }, 500)

        const currentSeed = settings.seed === -1 ? Math.floor(Math.random() * 2147483647) : settings.seed + i

        const response = await fetch(`${API_URL}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt,
            negative_prompt: negativePrompt,
            width: settings.width,
            height: settings.height,
            steps: settings.steps,
            cfg_scale: settings.cfgScale,
            seed: currentSeed
          })
        })

        clearInterval(pollProgress)
        const generationTime = (Date.now() - startTime) / 1000

        if (response.ok) {
          const data = await response.json()
          const imageData = {
            id: Date.now() + '_' + i,
            dataUrl: `data:image/png;base64,${data.image}`,
            prompt: prompt,
            negativePrompt: negativePrompt,
            width: settings.width,
            height: settings.height,
            steps: settings.steps,
            cfgScale: settings.cfgScale,
            seed: data.seed || currentSeed,
            model: loadedModel,
            timestamp: Date.now(),
            generationTime: generationTime
          }
          setGeneratedImages(prev => [...prev, imageData])
          setGallery(prev => [imageData, ...prev])
          updateStats(generationTime)
        } else {
          const data = await response.json()
          setError(data.error || t('errors.generationError'))
          break
        }
      } catch (err) {
        setError(t('errors.connectionError') + ': ' + err.message)
        break
      }
    }

    setGenerationProgress(100)
    setIsGenerating(false)
  }

  const handleImg2ImgGenerate = async (params) => {
    if (!loadedModel) {
      setError(t('generate.loadModelFirst'))
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)
    setError(null)

    const startTime = Date.now()

    try {
      const pollProgress = setInterval(async () => {
        try {
          const statusResponse = await fetch(`${API_URL}/generate/status`)
          const status = await statusResponse.json()
          if (status.total > 0) {
            setGenerationProgress((status.step / status.total) * 100)
          }
        } catch (err) {}
      }, 500)

      const endpoint = params.type === 'inpaint' ? 'inpaint' : 'img2img'
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      })

      clearInterval(pollProgress)
      const generationTime = (Date.now() - startTime) / 1000

      if (response.ok) {
        const data = await response.json()
        const imageData = {
          id: Date.now() + '_img2img',
          dataUrl: `data:image/png;base64,${data.image}`,
          prompt: params.prompt,
          negativePrompt: params.negative_prompt,
          seed: data.seed || params.seed,
          model: loadedModel,
          timestamp: Date.now(),
          generationTime: generationTime,
          type: params.type
        }
        setGeneratedImages([imageData])
        setGallery(prev => [imageData, ...prev])
        updateStats(generationTime)
      } else {
        const data = await response.json()
        setError(data.error || t('errors.generationError'))
      }
    } catch (err) {
      setError(t('errors.connectionError') + ': ' + err.message)
    }

    setGenerationProgress(100)
    setIsGenerating(false)
  }

  const saveImage = (imageData) => {
    if (!imageData) return
    const link = document.createElement('a')
    link.href = imageData.dataUrl || imageData
    link.download = `generated_${Date.now()}.${settings.format}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const deleteFromGallery = (imageId) => {
    setGallery(prev => prev.filter(img => img.id !== imageId))
  }

  const reuseFromGallery = (image) => {
    setPrompt(image.prompt)
    setNegativePrompt(image.negativePrompt || '')
    setSettings(prev => ({
      ...prev,
      width: image.width,
      height: image.height,
      steps: image.steps,
      cfgScale: image.cfgScale,
      seed: image.seed
    }))
    setActiveTab('generate')
  }

  return (
    <div className="app">
      <header className="header">
        <img src={logo} alt="UISD Logo" className="logo" />
        <Statistics stats={stats} onReset={resetStats} />
        <ThemeSwitcher />
        <LanguageSwitcher />
      </header>

      <nav className="tabs">
        <button className={activeTab === 'generate' ? 'active' : ''} onClick={() => setActiveTab('generate')}>
          {t('tabs.generate')}
        </button>
        <button className={activeTab === 'img2img' ? 'active' : ''} onClick={() => setActiveTab('img2img')}>
          {t('tabs.img2img')}
        </button>
        <button className={activeTab === 'inpaint' ? 'active' : ''} onClick={() => setActiveTab('inpaint')}>
          {t('tabs.inpaint')}
        </button>
        <button className={activeTab === 'training' ? 'active' : ''} onClick={() => setActiveTab('training')}>
          {t('tabs.training')}
        </button>
        <button className={activeTab === 'gallery' ? 'active' : ''} onClick={() => setActiveTab('gallery')}>
          {t('tabs.gallery')}
        </button>
        <button className={activeTab === 'models' ? 'active' : ''} onClick={() => setActiveTab('models')}>
          {t('tabs.models')}
        </button>
        <button className={activeTab === 'setup' ? 'active' : ''} onClick={() => setActiveTab('setup')}>
          {t('tabs.setup')}
        </button>
        <button className={activeTab === 'help' ? 'active' : ''} onClick={() => setActiveTab('help')}>
          {t('tabs.help')}
        </button>
      </nav>

      <main className="main">
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>x</button>
          </div>
        )}

        {activeTab === 'generate' && (
          <div className="generate-tab">
            <div className="left-panel">
              <div className="model-select-wrapper">
                <label htmlFor="model-select">{t('generate.selectModel')}</label>
                <select
                  id="model-select"
                  value={selectedModel || ''}
                  onChange={(e) => {
                    const modelId = e.target.value
                    if (modelId) {
                      setSelectedModel(modelId)
                      if (modelId !== loadedModel) {
                        loadModel(modelId)
                      }
                    }
                  }}
                  disabled={isLoading}
                >
                  <option value="">{t('generate.selectModelPlaceholder')}</option>
                  {models.filter(m => m.downloaded).map(model => (
                    <option key={model.id} value={model.id}>
                      {model.name} {loadedModel === model.id ? t('generate.modelActive') : ''}
                    </option>
                  ))}
                </select>
                {isLoading && <span className="loading-indicator">{t('generate.loading')}</span>}
              </div>

              <PromptInput
                prompt={prompt}
                setPrompt={setPrompt}
                negativePrompt={negativePrompt}
                setNegativePrompt={setNegativePrompt}
              />

              <ImageSettings settings={settings} setSettings={setSettings} />

              <GenerateButton
                onClick={generateImage}
                isGenerating={isGenerating}
                progress={generationProgress}
                disabled={!loadedModel || isGenerating}
                batchSize={settings.batchSize}
                currentBatch={currentBatchIndex}
              />
            </div>

            <div className="right-panel">
              <ImageDisplay
                image={generatedImages.length > 0 ? generatedImages[generatedImages.length - 1]?.dataUrl : null}
                images={generatedImages}
                onSave={saveImage}
                format={settings.format}
              />
            </div>
          </div>
        )}

        {activeTab === 'img2img' && (
          <Img2Img
            onGenerate={handleImg2ImgGenerate}
            isGenerating={isGenerating}
            progress={generationProgress}
            models={models}
            selectedModel={selectedModel}
            loadedModel={loadedModel}
            onLoadModel={loadModel}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'inpaint' && (
          <Inpainting
            onGenerate={handleImg2ImgGenerate}
            isGenerating={isGenerating}
            progress={generationProgress}
            models={models}
            selectedModel={selectedModel}
            loadedModel={loadedModel}
            onLoadModel={loadModel}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'training' && (
          <LoraTraining />
        )}

        {activeTab === 'gallery' && (
          <Gallery images={gallery} onDelete={deleteFromGallery} onReuse={reuseFromGallery} />
        )}

        {activeTab === 'models' && (
          <ModelSelector
            models={models}
            selectedModel={selectedModel}
            loadedModel={loadedModel}
            onLoad={loadModel}
            onRefresh={fetchModels}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'setup' && (
          <SetupPanel systemStatus={systemStatus} onRefresh={checkSystem} />
        )}

        {activeTab === 'help' && (
          <HelpGuide />
        )}
      </main>

      <footer className="footer">
        {systemStatus?.cuda_available ? (
          <span className="gpu-status active">{t('footer.gpuMode')} {systemStatus.gpu_name}</span>
        ) : (
          <span className="gpu-status inactive">{t('footer.cpuMode')}</span>
        )}
      </footer>
    </div>
  )
}

export default App
