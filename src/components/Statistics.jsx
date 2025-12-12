import { useState, useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

function Statistics({ stats, onReset }) {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)

  const formatTime = (seconds) => {
    if (seconds < 60) {
      return `${seconds.toFixed(1)}${t('stats.seconds')}`
    } else if (seconds < 3600) {
      const mins = Math.floor(seconds / 60)
      const secs = Math.floor(seconds % 60)
      return `${mins}${t('stats.minutes')} ${secs}${t('stats.seconds')}`
    } else {
      const hours = Math.floor(seconds / 3600)
      const mins = Math.floor((seconds % 3600) / 60)
      return `${hours}${t('stats.hours')} ${mins}${t('stats.minutes')}`
    }
  }

  const avgTime = stats.totalImages > 0
    ? (stats.totalGpuTime / stats.totalImages).toFixed(1)
    : 0

  return (
    <div className="statistics">
      <button
        className="stats-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title={t('stats.title')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 20V10M12 20V4M6 20v-6"/>
        </svg>
        <span className="stats-count">{stats.totalImages}</span>
      </button>

      {isOpen && (
        <div className="stats-dropdown">
          <div className="stats-header">
            <h4>{t('stats.title')}</h4>
            <button className="stats-close" onClick={() => setIsOpen(false)}>×</button>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{stats.totalImages}</span>
              <span className="stat-label">{t('stats.totalImages')}</span>
            </div>

            <div className="stat-item">
              <span className="stat-value">{formatTime(stats.totalGpuTime)}</span>
              <span className="stat-label">{t('stats.totalGpuTime')}</span>
            </div>

            <div className="stat-item">
              <span className="stat-value">{avgTime}{t('stats.seconds')}</span>
              <span className="stat-label">{t('stats.avgTime')}</span>
            </div>

            <div className="stat-item">
              <span className="stat-value">{stats.sessionImages}</span>
              <span className="stat-label">{t('stats.sessionImages')}</span>
            </div>
          </div>

          <div className="stats-details">
            <div className="stat-row">
              <span>{t('stats.lastGenTime')}:</span>
              <span>{stats.lastGenerationTime ? `${stats.lastGenerationTime.toFixed(1)}${t('stats.seconds')}` : '-'}</span>
            </div>
            <div className="stat-row">
              <span>{t('stats.fastestGen')}:</span>
              <span>{stats.fastestGeneration ? `${stats.fastestGeneration.toFixed(1)}${t('stats.seconds')}` : '-'}</span>
            </div>
            <div className="stat-row">
              <span>{t('stats.slowestGen')}:</span>
              <span>{stats.slowestGeneration ? `${stats.slowestGeneration.toFixed(1)}${t('stats.seconds')}` : '-'}</span>
            </div>
          </div>

          <button className="btn btn-reset-stats" onClick={onReset}>
            {t('stats.reset')}
          </button>
        </div>
      )}
    </div>
  )
}

export default Statistics
