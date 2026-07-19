import { useState } from 'react'
import type { Conversation } from '../api/types'
import { filterRecentCalls, type RecentRange } from '../lib/aggregate'

const STATUS: Record<string, { icon: string; label: string; cls: string }> = {
  success: { icon: '✓', label: 'Erfolgreich', cls: 'is-success' },
  failure: { icon: '✕', label: 'Fehlgeschlagen', cls: 'is-failure' },
  unknown: { icon: '○', label: 'Unbekannt', cls: 'is-unknown' },
}

function formatDuration(secs: number): string {
  if (secs < 60) return `${secs}s`
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}m ${s.toString().padStart(2, '0')}s`
}

function formatWhen(unixSecs: number, range: RecentRange): string {
  const d = new Date(unixSecs * 1000)
  const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
  if (range === 'day') return time
  const day = d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
  return `${day} · ${time}`
}

export function RecentCalls({ conversations }: { conversations: Conversation[] }) {
  const [range, setRange] = useState<RecentRange>('week')
  const calls = filterRecentCalls(conversations, range)

  return (
    <section className="card recent">
      <div className="card-head recent-head">
        <div>
          <span className="eyebrow">Verlauf</span>
          <h3 className="card-title">Letzte Anrufe</h3>
        </div>
        <div className="segment" role="group" aria-label="Zeitraum">
          <button
            type="button"
            className={`segment-btn${range === 'day' ? ' is-active' : ''}`}
            aria-pressed={range === 'day'}
            onClick={() => setRange('day')}
          >
            Täglich
          </button>
          <button
            type="button"
            className={`segment-btn${range === 'week' ? ' is-active' : ''}`}
            aria-pressed={range === 'week'}
            onClick={() => setRange('week')}
          >
            Wöchentlich
          </button>
        </div>
      </div>

      {calls.length === 0 ? (
        <div className="recent-empty">Keine Anrufe im gewählten Zeitraum.</div>
      ) : (
        <ul className="recent-list">
          {calls.map((c) => {
            const s = STATUS[c.callSuccessful] ?? STATUS.unknown
            return (
              <li className="recent-item" key={c.conversationId}>
                <span className={`recent-status ${s.cls}`} title={s.label} aria-label={s.label}>
                  {s.icon}
                </span>
                <div className="recent-body">
                  <p className="recent-summary">{c.transcriptSummary ?? 'Keine Zusammenfassung.'}</p>
                  <div className="recent-meta">
                    <span>{formatWhen(c.startTimeUnixSecs!, range)}</span>
                    <span className="recent-dot" aria-hidden="true">·</span>
                    <span>{formatDuration(c.callDurationSecs)}</span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
