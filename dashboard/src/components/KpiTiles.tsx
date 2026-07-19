import type { Conversation } from '../api/types'
import { computeKpis } from '../lib/aggregate'

function formatDuration(secs: number): string {
  if (secs < 60) return `${secs}s`
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}m ${s.toString().padStart(2, '0')}s`
}

export function KpiTiles({ conversations }: { conversations: Conversation[] }) {
  const k = computeKpis(conversations)
  const tiles = [
    { key: 'total', label: 'Anrufe gesamt', value: String(k.total), unit: '' },
    { key: 'avg', label: 'Ø Anrufdauer', value: formatDuration(k.avgDurationSecs), unit: '' },
    { key: 'cost', label: 'Verbrauch', value: k.totalCost.toLocaleString('de-DE'), unit: 'Credits' },
    { key: 'rate', label: 'Erfolgsquote', value: `${Math.round(k.successRate * 100)}`, unit: '%' },
  ]
  return (
    <div className="kpi-grid">
      {tiles.map((t) => (
        <div className="kpi-tile" key={t.key}>
          <div className="kpi-label">{t.label}</div>
          <div className="kpi-value">
            {t.value}
            {t.unit && <span className="kpi-unit">{t.unit}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
