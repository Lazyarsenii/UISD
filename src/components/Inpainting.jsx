import { useState, useRef, useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

function Inpainting({ onGenerate, isGenerating, progress, models, selectedModel, loadedModel, onLoadModel, isLoading }) {
  const { t } = useLanguage()
  const [sourceImage, setSourceImage] = useState(null)
  const [sourceImageData, setSourceImageData] = useState(null)
  const [maskData, setMaskData] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('(worst quality, low quality:1.4), blurry, ugly, deformed')
  const [brushSize, setBrushSize] = useState(30)
  const [steps, setSteps] = useState(30)
  const [cfgScale, setCfgScale] = useState(7)
  const [seed, setSeed] = useState(-1)
  const [isDrawing, setIsDrawing] = useState(false)

  const canvasRef = useRef(null)
  const maskCanvasRef = useRef(null)
  const containerRef = useRef(null)
  const fileInputRef = useRef(null)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const img = new Image()
        img.onload = () => {
          setSourceImage(event.target.result)
          setSourceImageData(event.target.result.split(',')[1])
          initCanvas(img)
        }
        img.src = event.target.result
      }
      reader.readAsDataURL(file)
    }
  }

  const initCanvas = (img) => {
    const canvas = canvasRef.current
    const maskCanvas = maskCanvasRef.current
    if (!canvas || !maskCanvas) return

    // Set canvas size to match image
    const maxWidth = 512
    const maxHeight = 512
    let width = img.width
    let height = img.height

    if (width > maxWidth) {
      height = (maxWidth / width) * height
      width = maxWidth
    }
    if (height > maxHeight) {
      width = (maxHeight / height) * width
      height = maxHeight
    }

    canvas.width = width
    canvas.height = height
    maskCanvas.width = width
    maskCanvas.height = height

    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0, width, height)

    // Clear mask
    const maskCtx = maskCanvas.getContext('2d')
    maskCtx.fillStyle = 'black'
    maskCtx.fillRect(0, 0, width, height)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const img = new Image()
        img.onload = () => {
          setSourceImage(event.target.result)
          setSourceImageData(event.target.result.split(',')[1])
          initCanvas(img)
        }
        img.src = event.target.result
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const getMousePos = (e) => {
    const canvas = maskCanvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    }
  }

  const startDrawing = (e) => {
    if (!sourceImage) return
    setIsDrawing(true)
    draw(e)
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    updateMaskData()
  }

  const draw = (e) => {
    if (!isDrawing || !sourceImage) return

    const maskCanvas = maskCanvasRef.current
    const ctx = maskCanvas.getContext('2d')
    const pos = getMousePos(e)

    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2)
    ctx.fill()
  }

  const updateMaskData = () => {
    const maskCanvas = maskCanvasRef.current
    if (maskCanvas) {
      const data = maskCanvas.toDataURL('image/png').split(',')[1]
      setMaskData(data)
    }
  }

  const clearMask = () => {
    const maskCanvas = maskCanvasRef.current
    if (maskCanvas) {
      const ctx = maskCanvas.getContext('2d')
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, maskCanvas.width, maskCanvas.height)
      setMaskData(null)
    }
  }

  const clearAll = () => {
    setSourceImage(null)
    setSourceImageData(null)
    setMaskData(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleGenerate = () => {
    if (!sourceImageData || !maskData || !prompt.trim()) return

    onGenerate({
      type: 'inpaint',
      image: sourceImageData,
      mask: maskData,
      prompt,
      negative_prompt: negativePrompt,
      steps,
      cfg_scale: cfgScale,
      seed: seed === -1 ? Math.floor(Math.random() * 2147483647) : seed
    })
  }

  const generateRandomSeed = () => {
    setSeed(Math.floor(Math.random() * 2147483647))
  }

  return (
    <div className="inpainting">
      <div className="inpainting-layout">
        <div className="inpainting-canvas-section">
          <div className="canvas-header">
            <h3>{t('inpaint.canvas')}</h3>
            <div className="canvas-controls">
              <button className="btn btn-small" onClick={clearMask}>
                {t('inpaint.clearMask')}
              </button>
              <button className="btn btn-small" onClick={clearAll}>
                {t('inpaint.clearAll')}
              </button>
            </div>
          </div>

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
              <p>{t('inpaint.uploadHint')}</p>
              <span>{t('img2img.dragDrop')}</span>
            </div>
          ) : (
            <div
              className="canvas-container"
              ref={containerRef}
              onMouseDown={startDrawing}
              onMouseUp={stopDrawing}
              onMouseMove={draw}
              onMouseLeave={stopDrawing}
            >
              <canvas ref={canvasRef} className="source-canvas" />
              <canvas ref={maskCanvasRef} className="mask-canvas" />
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />

          <div className="brush-settings">
            <label>
              {t('inpaint.brushSize')}: {brushSize}px
            </label>
            <input
              type="range"
              min="5"
              max="100"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
            />
          </div>

          <p className="canvas-hint">{t('inpaint.hint')}</p>
        </div>

        <div className="inpainting-settings-section">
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

          <div className="prompt-section">
            <div className="setting-group">
              <label>{t('inpaint.fillPrompt')}</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('inpaint.promptPlaceholder')}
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

          <div className="inpaint-settings">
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

          <button
            className="btn btn-generate"
            onClick={handleGenerate}
            disabled={!loadedModel || !sourceImage || !maskData || !prompt.trim() || isGenerating}
          >
            {isGenerating ? (
              <>
                <span className="progress-text">{t('generate.generating')} {Math.round(progress)}%</span>
                <div className="progress-bar" style={{ width: `${progress}%` }} />
              </>
            ) : (
              t('inpaint.regenerate')
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Inpainting
