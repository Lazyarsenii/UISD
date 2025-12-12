import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

function Gallery({ images, onDelete, onSelect, onReuse }) {
  const { t } = useLanguage()
  const [selectedImage, setSelectedImage] = useState(null)
  const [viewMode, setViewMode] = useState('grid')

  if (!images || images.length === 0) {
    return (
      <div className="gallery empty">
        <div className="gallery-empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21,15 16,10 5,21"/>
          </svg>
          <p>{t('gallery.empty')}</p>
        </div>
      </div>
    )
  }

  const handleImageClick = (image) => {
    setSelectedImage(image)
  }

  const closeModal = () => {
    setSelectedImage(null)
  }

  const handleDelete = (e, imageId) => {
    e.stopPropagation()
    if (confirm(t('gallery.confirmDelete'))) {
      onDelete(imageId)
    }
  }

  const handleReuse = (e, image) => {
    e.stopPropagation()
    onReuse(image)
    closeModal()
  }

  return (
    <div className="gallery">
      <div className="gallery-header">
        <h3>{t('gallery.title')} ({images.length})</h3>
        <div className="gallery-controls">
          <button
            className={'view-btn ' + (viewMode === 'grid' ? 'active' : '')}
            onClick={() => setViewMode('grid')}
            title={t('gallery.gridView')}
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
            </svg>
          </button>
          <button
            className={'view-btn ' + (viewMode === 'list' ? 'active' : '')}
            onClick={() => setViewMode('list')}
            title={t('gallery.listView')}
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <rect x="3" y="4" width="18" height="4"/>
              <rect x="3" y="10" width="18" height="4"/>
              <rect x="3" y="16" width="18" height="4"/>
            </svg>
          </button>
        </div>
      </div>

      <div className={'gallery-grid ' + viewMode}>
        {images.map((image) => (
          <div
            key={image.id}
            className="gallery-item"
            onClick={() => handleImageClick(image)}
          >
            <img src={image.dataUrl} alt={image.prompt} />
            <div className="gallery-item-overlay">
              <button
                className="btn-icon btn-delete"
                onClick={(e) => handleDelete(e, image.id)}
                title={t('gallery.delete')}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
              <button
                className="btn-icon btn-reuse"
                onClick={(e) => handleReuse(e, image)}
                title={t('gallery.reuse')}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10"/>
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                </svg>
              </button>
            </div>
            {viewMode === 'list' && (
              <div className="gallery-item-info">
                <p className="prompt">{image.prompt}</p>
                <div className="meta">
                  <span>{image.width}x{image.height}</span>
                  <span>{image.steps} steps</span>
                  <span>CFG {image.cfgScale}</span>
                  <span>Seed: {image.seed}</span>
                </div>
                <span className="date">{new Date(image.timestamp).toLocaleString()}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedImage && (
        <div className="gallery-modal" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>×</button>
            <div className="modal-image">
              <img src={selectedImage.dataUrl} alt={selectedImage.prompt} />
            </div>
            <div className="modal-info">
              <div className="info-section">
                <label>{t('gallery.prompt')}</label>
                <p>{selectedImage.prompt}</p>
              </div>
              {selectedImage.negativePrompt && (
                <div className="info-section">
                  <label>{t('gallery.negativePrompt')}</label>
                  <p>{selectedImage.negativePrompt}</p>
                </div>
              )}
              <div className="info-grid">
                <div className="info-item">
                  <label>{t('gallery.size')}</label>
                  <span>{selectedImage.width}x{selectedImage.height}</span>
                </div>
                <div className="info-item">
                  <label>{t('gallery.steps')}</label>
                  <span>{selectedImage.steps}</span>
                </div>
                <div className="info-item">
                  <label>{t('gallery.cfgScale')}</label>
                  <span>{selectedImage.cfgScale}</span>
                </div>
                <div className="info-item">
                  <label>{t('gallery.seed')}</label>
                  <span>{selectedImage.seed}</span>
                </div>
                <div className="info-item">
                  <label>{t('gallery.model')}</label>
                  <span>{selectedImage.model || 'Unknown'}</span>
                </div>
                <div className="info-item">
                  <label>{t('gallery.date')}</label>
                  <span>{new Date(selectedImage.timestamp).toLocaleString()}</span>
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn btn-reuse" onClick={(e) => handleReuse(e, selectedImage)}>
                  {t('gallery.reuseSettings')}
                </button>
                <button className="btn btn-save" onClick={() => {
                  const link = document.createElement('a')
                  link.href = selectedImage.dataUrl
                  link.download = 'generated_' + selectedImage.id + '.png'
                  link.click()
                }}>
                  {t('gallery.save')}
                </button>
                <button className="btn btn-delete" onClick={(e) => handleDelete(e, selectedImage.id)}>
                  {t('gallery.delete')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Gallery
