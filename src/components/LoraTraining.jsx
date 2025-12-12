import { useState, useRef, useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

function LoraTraining({ onTrainingComplete }) {
  const { t } = useLanguage()
  const [datasetPath, setDatasetPath] = useState('')
  const [outputName, setOutputName] = useState('')
  const [triggerWord, setTriggerWord] = useState('')
  const [isTraining, setIsTraining] = useState(false)
  const [progress, setProgress] = useState({ step: 0, total: 0, loss: 0, status: '' })
  const [logs, setLogs] = useState([])
  const [settings, setSettings] = useState({
    epochs: 10,
    batchSize: 1,
    learningRate: 1e-4,
    resolution: 512,
    networkDim: 32,
    networkAlpha: 16,
    repeats: 10
  })
  const [availableLoras, setAvailableLoras] = useState([])
  const logsEndRef = useRef(null)
  const folderInputRef = useRef(null)

  const addLog = (message) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`])
    setTimeout(() => logsEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  

  const browseFolder = async () => {
    try {
      const response = await fetch("http://127.0.0.1:5000/api/browse/folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Select training images folder" })
      })
      if (response.ok) {
        const data = await response.json()
        if (data.path) {
          setDatasetPath(data.path)
          addLog("Selected: " + data.path + " (" + (data.image_count || 0) + " images)")
        }
      }
    } catch (err) {
      folderInputRef.current?.click()
    }
  }

  const handleFolderSelect = (e) => {
    const files = e.target.files
    if (files && files.length > 0) {
      let imageCount = 0
      for (let i = 0; i < files.length; i++) {
        const name = files[i].name.toLowerCase()
        if (name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png") || name.endsWith(".webp")) {
          imageCount++
        }
      }
      addLog("Found " + imageCount + " images. Enter the full folder path above.")
    }
  }

  const startTraining = async () => {
    if (!datasetPath || !outputName || !triggerWord) {
      addLog(t('training.fillRequired'))
      return
    }

    setIsTraining(true)
    setProgress({ step: 0, total: 100, loss: 0, status: 'starting' })
    addLog(t('training.starting'))

    try {
      const response = await fetch('http://127.0.0.1:5000/api/training/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataset_path: datasetPath,
          output_name: outputName,
          trigger_word: triggerWord,
          ...settings
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Training failed to start')
      }

      // Poll for progress
      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await fetch('http://127.0.0.1:5000/api/training/status')
          const status = await statusRes.json()

          setProgress(status)

          if (status.log) {
            addLog(status.log)
          }

          if (status.status === 'completed') {
            clearInterval(pollInterval)
            setIsTraining(false)
            addLog(t('training.completed'))
            if (onTrainingComplete) onTrainingComplete(status.output_path)
            fetchAvailableLoras()
          } else if (status.status === 'error') {
            clearInterval(pollInterval)
            setIsTraining(false)
            addLog(`${t('training.error')}: ${status.error}`)
          }
        } catch (err) {
          // Ignore polling errors
        }
      }, 2000)

    } catch (err) {
      addLog(`${t('training.error')}: ${err.message}`)
      setIsTraining(false)
    }
  }

  const stopTraining = async () => {
    try {
      await fetch('http://127.0.0.1:5000/api/training/stop', { method: 'POST' })
      addLog(t('training.stopped'))
      setIsTraining(false)
    } catch (err) {
      addLog(`Error stopping: ${err.message}`)
    }
  }

  const fetchAvailableLoras = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/api/loras')
      if (res.ok) {
        const data = await res.json()
        setAvailableLoras(data)
      }
    } catch (err) {}
  }

  useEffect(() => {
    fetchAvailableLoras()
  }, [])

  const progressPercent = progress.total > 0 ? (progress.step / progress.total) * 100 : 0

  return (
    <div className="lora-training">
      <div className="training-layout">
        <div className="training-settings">
          <h3>{t('training.title')}</h3>
          <p className="training-desc">{t('training.description')}</p>

          <div className="setting-group">
            <label>{t('training.datasetPath')}</label>
            <div className="path-input-row">
              <input
                type="text"
                value={datasetPath}
                onChange={(e) => setDatasetPath(e.target.value)}
                placeholder={t('training.datasetPlaceholder')}
                disabled={isTraining}
              />
              <button className="btn btn-browse" onClick={browseFolder} disabled={isTraining}>...</button>
            </div>
            <span className="hint">{t('training.datasetHint')}</span>
          </div>

          <div className="setting-group">
            <label>{t('training.outputName')}</label>
            <input
              type="text"
              value={outputName}
              onChange={(e) => setOutputName(e.target.value)}
              placeholder={t('training.outputPlaceholder')}
              disabled={isTraining}
            />
          </div>

          <div className="setting-group">
            <label>{t('training.triggerWord')}</label>
            <input
              type="text"
              value={triggerWord}
              onChange={(e) => setTriggerWord(e.target.value)}
              placeholder={t('training.triggerPlaceholder')}
              disabled={isTraining}
            />
            <span className="hint">{t('training.triggerHint')}</span>
          </div>

          <div className="settings-grid">
            <div className="setting-group">
              <label>{t('training.epochs')}: {settings.epochs}</label>
              <input
                type="range"
                min="1"
                max="30"
                value={settings.epochs}
                onChange={(e) => setSettings(s => ({ ...s, epochs: parseInt(e.target.value) }))}
                disabled={isTraining}
              />
            </div>

            <div className="setting-group">
              <label>{t('training.repeats')}: {settings.repeats}</label>
              <input
                type="range"
                min="1"
                max="50"
                value={settings.repeats}
                onChange={(e) => setSettings(s => ({ ...s, repeats: parseInt(e.target.value) }))}
                disabled={isTraining}
              />
              <span className="hint">{t('training.repeatsHint')}</span>
            </div>

            <div className="setting-group">
              <label>{t('training.resolution')}: {settings.resolution}</label>
              <select
                value={settings.resolution}
                onChange={(e) => setSettings(s => ({ ...s, resolution: parseInt(e.target.value) }))}
                disabled={isTraining}
              >
                <option value={512}>512x512</option>
                <option value={768}>768x768</option>
              </select>
            </div>

            <div className="setting-group">
              <label>{t('training.networkDim')}: {settings.networkDim}</label>
              <select
                value={settings.networkDim}
                onChange={(e) => setSettings(s => ({ ...s, networkDim: parseInt(e.target.value) }))}
                disabled={isTraining}
              >
                <option value={8}>8 (4MB, fast)</option>
                <option value={16}>16 (8MB)</option>
                <option value={32}>32 (16MB, balanced)</option>
                <option value={64}>64 (32MB)</option>
                <option value={128}>128 (64MB, best)</option>
              </select>
              <span className="hint">{t('training.networkDimHint')}</span>
            </div>

            <div className="setting-group">
              <label>{t('training.learningRate')}</label>
              <select
                value={settings.learningRate}
                onChange={(e) => setSettings(s => ({ ...s, learningRate: parseFloat(e.target.value) }))}
                disabled={isTraining}
              >
                <option value={5e-5}>5e-5 (conservative)</option>
                <option value={1e-4}>1e-4 (default)</option>
                <option value={2e-4}>2e-4 (aggressive)</option>
              </select>
            </div>
          </div>

          <div className="training-actions">
            {!isTraining ? (
              <button className="btn btn-train" onClick={startTraining}>
                {t('training.startTraining')}
              </button>
            ) : (
              <button className="btn btn-stop" onClick={stopTraining}>
                {t('training.stopTraining')}
              </button>
            )}
          </div>

          {isTraining && (
            <div className="training-progress">
              <div className="progress-info">
                <span>{t('training.step')}: {progress.step}/{progress.total}</span>
                <span>{t('training.loss')}: {progress.loss?.toFixed(4) || '-'}</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${progressPercent}%` }} />
              </div>
              <span className="progress-status">{progress.status}</span>
            </div>
          )}
        </div>

        <div className="training-logs-section">
          <h3>{t('training.logs')}</h3>
          <div className="training-logs">
            {logs.length === 0 ? (
              <p className="no-logs">{t('training.noLogs')}</p>
            ) : (
              logs.map((log, i) => <div key={i} className="log-line">{log}</div>)
            )}
            <div ref={logsEndRef} />
          </div>

          {availableLoras.length > 0 && (
            <div className="available-loras">
              <h4>{t('training.availableLoras')}</h4>
              <ul>
                {availableLoras.map(lora => (
                  <li key={lora.name}>
                    <span className="lora-name">{lora.name}</span>
                    <span className="lora-size">{lora.size}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default LoraTraining
