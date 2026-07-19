import type { Conversation } from '../api/types'

export function computeKpis(convs: Conversation[]) {
  const total = convs.length
  if (total === 0) return { total: 0, avgDurationSecs: 0, totalCost: 0, successRate: 0 }
  const totalDuration = convs.reduce((s, c) => s + (c.callDurationSecs || 0), 0)
  const totalCost = convs.reduce((s, c) => s + (c.cost || 0), 0)
  const successes = convs.filter((c) => c.callSuccessful === 'success').length
  return {
    total,
    avgDurationSecs: Math.round(totalDuration / total),
    totalCost,
    successRate: successes / total,
  }
}

export function computeSuccessBreakdown(convs: Conversation[]) {
  const counts = new Map<string, number>()
  for (const c of convs) {
    const key = c.callSuccessful || 'unknown'
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts.entries()].map(([label, value]) => ({ label, value }))
}

const BUCKETS: { bucket: string; test: (s: number) => boolean }[] = [
  { bucket: '0–30s', test: (s) => s < 30 },
  { bucket: '30–60s', test: (s) => s >= 30 && s < 60 },
  { bucket: '1–2min', test: (s) => s >= 60 && s < 120 },
  { bucket: '2–5min', test: (s) => s >= 120 && s < 300 },
  { bucket: '5min+', test: (s) => s >= 300 },
]

export function computeDurationHistogram(convs: Conversation[]) {
  return BUCKETS.map(({ bucket, test }) => ({
    bucket,
    count: convs.filter((c) => test(c.callDurationSecs || 0)).length,
  }))
}

export type RecentRange = 'day' | 'week'

const RANGE_SECS: Record<RecentRange, number> = {
  day: 86_400,
  week: 7 * 86_400,
}

/**
 * Filtert die Anrufe auf einen Zeitraum vor dem jüngsten Anruf im Datensatz.
 * Der Referenzpunkt kommt bewusst aus den Daten (nicht "Wall-Clock-jetzt"),
 * damit die Ansicht auch bei statischen Demo-Daten befüllt bleibt.
 * Ergebnis ist absteigend sortiert (neueste zuerst); Anrufe ohne
 * Zeitstempel werden ausgelassen, da sie sich zeitlich nicht einordnen lassen.
 */
export function filterRecentCalls(convs: Conversation[], range: RecentRange): Conversation[] {
  const dated = convs.filter((c): c is Conversation & { startTimeUnixSecs: number } =>
    typeof c.startTimeUnixSecs === 'number',
  )
  if (dated.length === 0) return []
  const reference = Math.max(...dated.map((c) => c.startTimeUnixSecs))
  const cutoff = reference - RANGE_SECS[range]
  return dated
    .filter((c) => c.startTimeUnixSecs >= cutoff)
    .sort((a, b) => b.startTimeUnixSecs - a.startTimeUnixSecs)
}
