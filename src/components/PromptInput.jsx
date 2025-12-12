import { useLanguage } from '../i18n/LanguageContext'

function PromptInput({ prompt, setPrompt, negativePrompt, setNegativePrompt }) {
  const { t } = useLanguage()

  return (
    <div className="prompt-input">
      <div className="input-group">
        <label htmlFor="prompt">{t('generate.prompt')}</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={t('generate.promptPlaceholder')}
          rows={4}
        />
        <span className="char-count">{prompt.length}</span>
      </div>

      <div className="input-group">
        <label htmlFor="negative-prompt">
          {t('generate.negativePrompt')}
          <span className="optional">({t('generate.negativePromptHint')})</span>
        </label>
        <textarea
          id="negative-prompt"
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
          placeholder={t('generate.negativePromptPlaceholder')}
          rows={2}
        />
      </div>

      <div className="prompt-suggestions">
        <span className="suggestions-label">{t('generate.suggestions')}</span>
        <div className="suggestion-chips">
          <button onClick={() => setNegativePrompt(prev => prev + (prev ? ', ' : '') + 'blurry, low quality')}>
            low quality
          </button>
          <button onClick={() => setNegativePrompt(prev => prev + (prev ? ', ' : '') + 'deformed, distorted')}>
            deformed
          </button>
          <button onClick={() => setNegativePrompt(prev => prev + (prev ? ', ' : '') + 'watermark, text')}>
            watermark
          </button>
          <button onClick={() => setNegativePrompt(prev => prev + (prev ? ', ' : '') + 'bad anatomy, bad hands')}>
            bad anatomy
          </button>
        </div>
      </div>
    </div>
  )
}

export default PromptInput
