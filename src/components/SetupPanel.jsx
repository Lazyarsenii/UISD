import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

function SetupPanel({ systemStatus, onRefresh }) {
  const { t } = useLanguage()
  const [installing, setInstalling] = useState(false)
  const [installLog, setInstallLog] = useState('')

  const installDependencies = async () => {
    setInstalling(true)
    setInstallLog(t('setup.installing') + '\n')

    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.installDependencies()
        setInstallLog(prev => prev + result)
      } else {
        setInstallLog(prev => prev + 'Run the app via Electron to install dependencies.\n')
        setInstallLog(prev => prev + '\nOr install manually:\n')
        setInstallLog(prev => prev + 'pip install -r python/requirements.txt\n')
      }
    } catch (err) {
      setInstallLog(prev => prev + 'Error: ' + err.message + '\n')
    } finally {
      setInstalling(false)
      onRefresh()
    }
  }

  return (
    <div className="setup-panel">
      <h2>{t('setup.title')}</h2>

      <div className="system-status">
        <h3>{t('setup.systemStatus')}</h3>

        <div className="status-grid">
          <div className="status-item">
            <span className="label">{t('setup.pythonDeps')}</span>
            <span className={'value ' + (systemStatus?.dependencies_installed ? 'ok' : 'error')}>
              {systemStatus?.dependencies_installed ? t('setup.installed') : t('setup.notInstalled')}
            </span>
          </div>

          <div className="status-item">
            <span className="label">{t('setup.cuda')}</span>
            <span className={'value ' + (systemStatus?.cuda_available ? 'ok' : 'warning')}>
              {systemStatus?.cuda_available ? t('setup.available') : t('setup.notAvailable')}
            </span>
          </div>

          {systemStatus?.gpu_name && (
            <div className="status-item">
              <span className="label">{t('setup.gpu')}</span>
              <span className="value">{systemStatus.gpu_name}</span>
            </div>
          )}

          <div className="status-item">
            <span className="label">{t('setup.pythonVersion')}</span>
            <span className="value">{systemStatus?.python_version?.split(' ')[0] || t('setup.unknown')}</span>
          </div>
        </div>

        <button className="btn btn-refresh" onClick={onRefresh}>
          {t('setup.refreshStatus')}
        </button>
      </div>

      <div className="install-section">
        <h3>{t('setup.installDeps')}</h3>
        <p>{t('setup.installDesc')}</p>

        <button
          className="btn btn-install"
          onClick={installDependencies}
          disabled={installing}
        >
          {installing ? t('setup.installing') : t('setup.installButton')}
        </button>

        {installLog && (
          <div className="install-log">
            <pre>{installLog}</pre>
          </div>
        )}
      </div>

      <div className="manual-instructions">
        <h3>{t('setup.manualInstall')}</h3>
        <p>{t('setup.manualDesc')}</p>

        <div className="code-block">
          <code>
            # Install PyTorch with CUDA<br/>
            pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121<br/>
            <br/>
            # Install other dependencies<br/>
            pip install -r python/requirements.txt
          </code>
        </div>

        <p className="note">
          {t('setup.cpuNote')}
        </p>
        <div className="code-block">
          <code>pip install torch torchvision</code>
        </div>
      </div>
    </div>
  )
}

export default SetupPanel
