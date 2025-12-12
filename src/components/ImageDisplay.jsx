import { useLanguage } from '../i18n/LanguageContext'

function ImageDisplay({ image, onSave, format }) {
  const { t } = useLanguage()

  if (!image) {
    return (
      <div className="image-display empty">
        <div className="placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21,15 16,10 5,21"/>
          </svg>
          <p>{t('generate.placeholder')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="image-display">
      <div className="image-container">
        <img src={image} alt="Generated" />
      </div>

      <div className="image-actions">
        <button className="btn btn-save" onClick={onSave}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          {t('generate.save')} ({format.toUpperCase()})
        </button>
      </div>
    </div>
  )
}

export default ImageDisplay
