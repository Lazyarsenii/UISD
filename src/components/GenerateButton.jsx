import { useLanguage } from '../i18n/LanguageContext'

function GenerateButton({ onClick, isGenerating, progress, disabled }) {
  const { t } = useLanguage()

  return (
    <div className="generate-button-wrapper">
      <button
        className={`generate-button ${isGenerating ? 'generating' : ''}`}
        onClick={onClick}
        disabled={disabled}
      >
        {isGenerating ? (
          <>
            <span className="spinner"></span>
            {t('generate.generating')} {Math.round(progress)}%
          </>
        ) : (
          t('generate.generateButton')
        )}
      </button>

      {isGenerating && (
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  )
}

export default GenerateButton
