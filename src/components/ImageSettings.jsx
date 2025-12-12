import { useLanguage } from '../i18n/LanguageContext'

function ImageSettings({ settings, setSettings }) {
  const { t } = useLanguage()

  const sizes = [
    { value: '512x512', width: 512, height: 512, label: '512x512' },
    { value: '512x768', width: 512, height: 768, label: '512x768 (Portrait)' },
    { value: '768x512', width: 768, height: 512, label: '768x512 (Landscape)' },
    { value: '768x768', width: 768, height: 768, label: '768x768' },
    { value: '1024x1024', width: 1024, height: 1024, label: '1024x1024 (SDXL)' }
  ]

  const formats = [
    { value: 'png', label: 'PNG' },
    { value: 'jpg', label: 'JPEG' },
    { value: 'webp', label: 'WebP' }
  ]

  const batchSizes = [1, 2, 4]

  const handleSizeChange = (e) => {
    const selected = sizes.find(s => s.value === e.target.value)
    if (selected) {
      setSettings(prev => ({
        ...prev,
        width: selected.width,
        height: selected.height
      }))
    }
  }

  const generateRandomSeed = () => {
    const seed = Math.floor(Math.random() * 2147483647)
    setSettings(prev => ({ ...prev, seed: seed }))
  }

  const currentSize = `${settings.width}x${settings.height}`

  return (
    <div className="image-settings">
      <h3>{t('generate.settings')}</h3>

      <div className="setting-group">
        <label>{t('generate.resolution')}</label>
        <select value={currentSize} onChange={handleSizeChange}>
          {sizes.map(size => (
            <option key={size.value} value={size.value}>
              {size.label}
            </option>
          ))}
        </select>
      </div>

      <div className="setting-group">
        <label>{t('generate.batchSize')}</label>
        <div className="batch-selector">
          {batchSizes.map(size => (
            <button
              key={size}
              className={'batch-btn ' + (settings.batchSize === size ? 'active' : '')}
              onClick={() => setSettings(prev => ({ ...prev, batchSize: size }))}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-group">
        <label>
          {t('generate.seed')}
          <span className="hint">({t('generate.seedHint')})</span>
        </label>
        <div className="seed-input-row">
          <input
            type="number"
            value={settings.seed === -1 ? '' : settings.seed}
            placeholder={t('generate.randomSeed')}
            onChange={(e) => {
              const val = e.target.value
              setSettings(prev => ({ 
                ...prev, 
                seed: val === '' ? -1 : parseInt(val) 
              }))
            }}
          />
          <button 
            className="btn btn-random" 
            onClick={generateRandomSeed}
            title={t('generate.generateSeed')}
          >
            🎲
          </button>
          <button 
            className="btn btn-clear-seed" 
            onClick={() => setSettings(prev => ({ ...prev, seed: -1 }))}
            title={t('generate.clearSeed')}
          >
            ✕
          </button>
        </div>
      </div>

      <div className="setting-group">
        <label>{t('generate.format')}</label>
        <select
          value={settings.format}
          onChange={(e) => setSettings(prev => ({ ...prev, format: e.target.value }))}
        >
          {formats.map(format => (
            <option key={format.value} value={format.value}>
              {format.label}
            </option>
          ))}
        </select>
      </div>

      <div className="setting-group">
        <label>
          {t('generate.steps')}: {settings.steps}
          <span className="hint">({t('generate.stepsHint')})</span>
        </label>
        <input
          type="range"
          min="10"
          max="50"
          value={settings.steps}
          onChange={(e) => setSettings(prev => ({ ...prev, steps: parseInt(e.target.value) }))}
        />
      </div>

      <div className="setting-group">
        <label>
          {t('generate.cfgScale')}: {settings.cfgScale}
          <span className="hint">({t('generate.cfgScaleHint')})</span>
        </label>
        <input
          type="range"
          min="1"
          max="20"
          step="0.5"
          value={settings.cfgScale}
          onChange={(e) => setSettings(prev => ({ ...prev, cfgScale: parseFloat(e.target.value) }))}
        />
      </div>
    </div>
  )
}

export default ImageSettings
