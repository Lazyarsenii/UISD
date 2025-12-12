import { useState, useRef } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

function Img2Img({ onGenerate, isGenerating, progress, models, selectedModel, loadedModel, onLoadModel, isLoading }) {
  const { t } = useLanguage()
  const [sourceImage, setSourceImage] = useState(null)
  const [sourceImageData, setSourceImageData] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('(worst quality, low quality:1.4), blurry, ugly, deformed')
  const [strength, setStrength] = useState(0.75)
  const [steps, setSteps] = useState(30)
  const [cfgScale, setCfgScale] = useState(7)
  const [seed, setSeed] = useState(-1)
  const fileInputRef = useRef(null)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setSourceImage(event.target.result)
        // Extract base64 data without the prefix
        const base64 = event.target.result.split(',')[1]
        setSourceImageData(base64)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setSourceImage(event.target.result)
        const base64 = event.target.result.split(',')[1]
        setSourceImageData(base64)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const clearImage = () => {
    setSourceImage(null)
    setSourceImageData(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleGenerate = () => {
    if (!sourceImageData || !prompt.trim()) return

    onGenerate({
      type: 'img2img',
      image: sourceImageData,
      prompt,
      negative_prompt: negativePrompt,
      strength,
      steps,
      cfg_scale: cfgScale,
      seed: seed === -1 ? Math.floor(Math.random() * 2147483647) : seed
    })
  }

  const generateRandomSeed = () => {
    setSeed(Math.floor(Math.random() * 2147483647))
  }

  return (
    <div className="img2img">
      <div className="img2img-layout">
        <div className="img2img-left">
          <div className="upload-section">
            <h3>{t('img2img.sourceImage')}</h3>

            {!sourceImage ? (
              <div
                className="upload-area"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <p>{t('img2img.uploadHint')}</p>
                <span>{t('img2img.dragDrop')}</span>
              </div>
            ) : (
              <div className="source-image-container">
                <img src={sourceImage} alt="Source" />
                <button className="btn-clear-image" onClick={clearImage}>×</button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div className="model-select-wrapper">
            <label>{t('generate.selectModel')}</label>
            <select
              value={selectedModel || ''}
              onChange={(e) => e.target.value && onLoadModel(e.target.value)}
              disabled={isLoading || isGenerating}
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

          <div className="img2img-settings">
            <div className="setting-group">
              <label>
                {t('img2img.strength')}: {strength.toFixed(2)}
                <span className="hint">({t('img2img.strengthHint')})</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={strength}
                onChange={(e) => setStrength(parseFloat(e.target.value))}
              />
            </div>

            <div className="setting-group">
              <label>
                {t('generate.steps')}: {steps}
              </label>
              <input
                type="range"
                min="10"
                max="50"
                value={steps}
                onChange={(e) => setSteps(parseInt(e.target.value))}
              />
            </div>

            <div className="setting-group">
              <label>
                {t('generate.cfgScale')}: {cfgScale}
              </label>
              <input
                type="range"
                min="1"
                max="20"
                step="0.5"
                value={cfgScale}
                onChange={(e) => setCfgScale(parseFloat(e.target.value))}
              />
            </div>

            <div className="setting-group">
              <label>{t('generate.seed')}</label>
              <div className="seed-input-row">
                <input
                  type="number"
                  value={seed === -1 ? '' : seed}
                  placeholder={t('generate.randomSeed')}
                  onChange={(e) => setSeed(e.target.value === '' ? -1 : parseInt(e.target.value))}
                />
                <button className="btn btn-random" onClick={generateRandomSeed}>🎲</button>
                <button className="btn btn-clear-seed" onClick={() => setSeed(-1)}>✕</button>
              </div>
            </div>
          </div>
        </div>

        <div className="img2img-right">
          <div className="prompt-section">
            <div className="setting-group">
              <label>{t('generate.prompt')}</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('img2img.promptPlaceholder')}
                rows={5}
              />
            </div>

            <div className="setting-group">
              <label>{t('generate.negativePrompt')}</label>
              <textarea
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder={t('generate.negativePromptPlaceholder')}
                rows={3}
              />
            </div>
          </div>

          <button
            className="btn btn-generate"
            onClick={handleGenerate}
            disabled={!loadedModel || !sourceImage || !prompt.trim() || isGenerating}
          >
            {isGenerating ? (
              <>
                <span className="progress-text">{t('generate.generating')} {Math.round(progress)}%</span>
                <div className="progress-bar" style={{ width: `${progress}%` }} />
              </>
            ) : (
              t('img2img.transform')
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Img2Img
