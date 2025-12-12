import { useLanguage } from '../i18n/LanguageContext'

function HelpGuide() {
  const { t } = useLanguage()

  return (
    <div className="help-guide">
      <h2>{t('help.title')}</h2>
      
      <section className="help-section">
        <h3>{t('help.gettingStarted')}</h3>
        <ol>
          <li>{t('help.step1')}</li>
          <li>{t('help.step2')}</li>
          <li>{t('help.step3')}</li>
          <li>{t('help.step4')}</li>
        </ol>
      </section>

      <section className="help-section">
        <h3>{t('help.generationTitle')}</h3>
        <div className="help-content">
          <h4>{t('help.promptTips')}</h4>
          <ul>
            <li>{t('help.promptTip1')}</li>
            <li>{t('help.promptTip2')}</li>
            <li>{t('help.promptTip3')}</li>
            <li>{t('help.promptTip4')}</li>
          </ul>

          <h4>{t('help.negativePromptTitle')}</h4>
          <p>{t('help.negativePromptDesc')}</p>

          <h4>{t('help.parametersTitle')}</h4>
          <div className="param-list">
            <div className="param-item">
              <strong>Steps ({t('help.steps')})</strong>
              <p>{t('help.stepsDesc')}</p>
              <ul>
                <li>10-20: {t('help.stepsFast')}</li>
                <li>25-35: {t('help.stepsBalanced')}</li>
                <li>40-50: {t('help.stepsQuality')}</li>
              </ul>
            </div>

            <div className="param-item">
              <strong>CFG Scale</strong>
              <p>{t('help.cfgDesc')}</p>
              <ul>
                <li>1-5: {t('help.cfgCreative')}</li>
                <li>6-8: {t('help.cfgBalanced')}</li>
                <li>9-15: {t('help.cfgStrict')}</li>
              </ul>
            </div>

            <div className="param-item">
              <strong>Seed</strong>
              <p>{t('help.seedDesc')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="help-section">
        <h3>{t('help.img2imgTitle')}</h3>
        <div className="help-content">
          <p>{t('help.img2imgDesc')}</p>
          
          <h4>{t('help.strengthTitle')}</h4>
          <p>{t('help.strengthDesc')}</p>
          <div className="param-list">
            <div className="param-item">
              <strong>0.1-0.3</strong>
              <p>{t('help.strengthLow')}</p>
            </div>
            <div className="param-item">
              <strong>0.4-0.5</strong>
              <p>{t('help.strengthMedium')}</p>
            </div>
            <div className="param-item">
              <strong>0.6-0.7</strong>
              <p>{t('help.strengthHigh')}</p>
            </div>
            <div className="param-item">
              <strong>0.8-1.0</strong>
              <p>{t('help.strengthMax')}</p>
            </div>
          </div>
          
          <div className="help-tip">
            <strong>{t('help.tipTitle')}</strong>
            <p>{t('help.img2imgTip')}</p>
          </div>
        </div>
      </section>

      <section className="help-section">
        <h3>{t('help.inpaintTitle')}</h3>
        <div className="help-content">
          <p>{t('help.inpaintDesc')}</p>
          <ol>
            <li>{t('help.inpaintStep1')}</li>
            <li>{t('help.inpaintStep2')}</li>
            <li>{t('help.inpaintStep3')}</li>
            <li>{t('help.inpaintStep4')}</li>
          </ol>
          <div className="help-tip">
            <strong>{t('help.tipTitle')}</strong>
            <p>{t('help.inpaintTip')}</p>
          </div>
        </div>
      </section>

      <section className="help-section">
        <h3>{t('help.loraTitle')}</h3>
        <div className="help-content">
          <p>{t('help.loraDesc')}</p>
          
          <h4>{t('help.loraRequirements')}</h4>
          <ul>
            <li>{t('help.loraReq1')}</li>
            <li>{t('help.loraReq2')}</li>
            <li>{t('help.loraReq3')}</li>
          </ul>

          <h4>{t('help.loraParams')}</h4>
          <div className="param-list">
            <div className="param-item">
              <strong>{t('help.loraEpochs')}</strong>
              <p>{t('help.loraEpochsDesc')}</p>
            </div>
            <div className="param-item">
              <strong>{t('help.loraRepeats')}</strong>
              <p>{t('help.loraRepeatsDesc')}</p>
            </div>
            <div className="param-item">
              <strong>Network Dim</strong>
              <p>{t('help.loraDimDesc')}</p>
            </div>
          </div>

          <div className="help-tip">
            <strong>{t('help.tipTitle')}</strong>
            <p>{t('help.loraTip')}</p>
          </div>
        </div>
      </section>

      <section className="help-section">
        <h3>{t('help.modelsTitle')}</h3>
        <div className="help-content">
          <h4>SD 1.5</h4>
          <p>{t('help.sd15Desc')}</p>
          
          <h4>SDXL</h4>
          <p>{t('help.sdxlDesc')}</p>

          <div className="help-tip">
            <strong>{t('help.tipTitle')}</strong>
            <p>{t('help.modelsTip')}</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HelpGuide
