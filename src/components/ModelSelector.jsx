import { useState, useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

const API_URL = 'http://127.0.0.1:5000/api'

function ModelSelector({ models, selectedModel, loadedModel, onLoad, onRefresh, isLoading }) {
  const { t } = useLanguage()
  const [modelsDir, setModelsDir] = useState('')
  const [deleting, setDeleting] = useState({})
  const [filterType, setFilterType] = useState('all') // 'all', 'sd15', 'sdxl', 'downloaded'

  useEffect(() => {
    fetchModelsDir()
  }, [])

  const fetchModelsDir = async () => {
    try {
      const response = await fetch(`${API_URL}/settings/models-dir`)
      if (response.ok) {
        const data = await response.json()
        setModelsDir(data.path)
      }
    } catch (err) {
      console.error('Failed to fetch models dir:', err)
    }
  }

  const selectFolder = async () => {
    if (window.electronAPI?.selectFolder) {
      const folder = await window.electronAPI.selectFolder()
      if (folder) {
        // Auto-save on select
        try {
          const response = await fetch(`${API_URL}/settings/models-dir`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: folder })
          })

          if (response.ok) {
            setModelsDir(folder)
            onRefresh()
          }
        } catch (err) {
          console.error('Failed to update models dir:', err)
        }
      }
    }
  }

  const handleDelete = async (modelId) => {
    if (!confirm(t('models.confirmDelete'))) return

    setDeleting(prev => ({ ...prev, [modelId]: true }))

    try {
      const response = await fetch(`${API_URL}/models/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_id: modelId })
      })

      if (response.ok) {
        onRefresh()
      }
    } catch (err) {
      console.error('Failed to delete model:', err)
    } finally {
      setDeleting(prev => ({ ...prev, [modelId]: false }))
    }
  }

  // Filter models based on selected filter
  const filteredModels = models.filter(model => {
    if (filterType === 'all') return true
    if (filterType === 'downloaded') return model.downloaded
    return model.type === filterType
  })

  return (
    <div className="model-selector">
      <h2>{t('models.title')}</h2>

      <div className="models-dir-setting">
        <label>{t('models.modelsDir')}</label>
        <div className="dir-input-row">
          <input
            type="text"
            value={modelsDir}
            readOnly
            placeholder={t('models.modelsDirPlaceholder')}
          />
          <button className="btn" onClick={selectFolder}>
            Обрати папку
          </button>
          <button className="btn btn-refresh-small" onClick={onRefresh} title={t('models.refresh')}>
            ↻
          </button>
        </div>
        <p className="dir-hint">
          {t('models.dirHint')}
        </p>
      </div>

      <div className="models-filter">
        <button
          className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
          onClick={() => setFilterType('all')}
        >
          Всі ({models.length})
        </button>
        <button
          className={`filter-btn ${filterType === 'downloaded' ? 'active' : ''}`}
          onClick={() => setFilterType('downloaded')}
        >
          Завантажені ({models.filter(m => m.downloaded).length})
        </button>
        <button
          className={`filter-btn ${filterType === 'sd15' ? 'active' : ''}`}
          onClick={() => setFilterType('sd15')}
        >
          SD 1.5 ({models.filter(m => m.type === 'sd15').length})
        </button>
        <button
          className={`filter-btn ${filterType === 'sdxl' ? 'active' : ''}`}
          onClick={() => setFilterType('sdxl')}
        >
          SDXL ({models.filter(m => m.type === 'sdxl').length})
        </button>
      </div>

      <div className="models-grid">
        {filteredModels.map(model => (
          <div
            key={model.id}
            className={`model-card ${loadedModel === model.id ? 'loaded' : ''} ${model.downloaded ? 'available' : 'not-available'}`}
          >
            <div className="model-info">
              <h3>{model.name}</h3>
              <p className="model-description">{model.description}</p>
              <div className="model-badges">
                <span className={`model-type ${model.type}`}>{model.type.toUpperCase()}</span>
                <span className="model-size">~{model.size_gb} GB</span>
              </div>
            </div>

            <div className="model-status">
              {model.downloaded ? (
                <span className="status downloaded">
                  ✓ {t('models.found')} {model.actual_size && `(${model.actual_size})`}
                </span>
              ) : (
                <span className="status not-downloaded">{t('models.notFound')}</span>
              )}
            </div>

            <div className="model-actions">
              {!model.downloaded && model.download_url && (
                <button
                  className="btn btn-download-link"
                  onClick={() => {
                    if (window.electronAPI?.openExternal) {
                      window.electronAPI.openExternal(model.download_url)
                    } else {
                      window.open(model.download_url, '_blank')
                    }
                  }}
                >
                  Завантажити з Civitai ↗
                </button>
              )}

              {model.downloaded && loadedModel !== model.id && (
                <>
                  <button
                    className="btn btn-load"
                    onClick={() => onLoad(model.id)}
                    disabled={isLoading}
                  >
                    {isLoading ? t('generate.loading') : t('models.activate')}
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDelete(model.id)}
                    disabled={deleting[model.id]}
                  >
                    {deleting[model.id] ? '...' : t('models.delete')}
                  </button>
                </>
              )}

              {loadedModel === model.id && (
                <>
                  <span className="active-badge">{t('models.active')}</span>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDelete(model.id)}
                    disabled={deleting[model.id]}
                  >
                    Видалити
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="models-info">
        <h3>{t('models.howToDownload')}</h3>
        <ol>
          <li>{t('models.step1')}</li>
          <li>{t('models.step2')}</li>
          <li>{t('models.step3')}</li>
          <li>{t('models.step4')}</li>
        </ol>
        <div className="models-tips">
          <h4>{t('models.recommendations')}</h4>
          <ul>
            <li><strong>SD 1.5</strong> - {t('models.sd15Hint')}</li>
            <li><strong>SDXL</strong> - {t('models.sdxlHint')}</li>
            <li>{t('models.safetensorsHint')}</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ModelSelector
