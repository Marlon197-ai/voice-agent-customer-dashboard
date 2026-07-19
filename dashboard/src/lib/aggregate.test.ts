import { describe, it, expect } from 'vitest'
import { computeKpis, computeSuccessBreakdown, computeDurationHistogram, filterRecentCalls } from './aggregate'
import type { Conversation } from '../api/types'

const c = (over: Partial<Conversation>): Conversation => ({
  conversationId: 'x', callDurationSecs: 0, cost: 0, callSuccessful: 'success', ...over,
})

describe('computeKpis', () => {
  it('leere Eingabe → alle 0', () => {
    expect(computeKpis([])).toEqual({ total: 0, avgDurationSecs: 0, totalCost: 0, successRate: 0 })
  })
  it('berechnet Summe, Mittel und Erfolgsquote', () => {
    const data = [
      c({ callDurationSecs: 10, cost: 100, callSuccessful: 'success' }),
      c({ callDurationSecs: 30, cost: 200, callSuccessful: 'failure' }),
    ]
    const k = computeKpis(data)
    expect(k.total).toBe(2)
    expect(k.avgDurationSecs).toBe(20)
    expect(k.totalCost).toBe(300)
    expect(k.successRate).toBeCloseTo(0.5)
  })
})

describe('computeSuccessBreakdown', () => {
  it('gruppiert nach callSuccessful', () => {
    const data = [c({ callSuccessful: 'success' }), c({ callSuccessful: 'success' }), c({ callSuccessful: 'failure' })]
    const r = computeSuccessBreakdown(data)
    expect(r.find((x) => x.label === 'success')?.value).toBe(2)
    expect(r.find((x) => x.label === 'failure')?.value).toBe(1)
  })
})

describe('computeDurationHistogram', () => {
  it('ordnet Dauern den richtigen Buckets zu', () => {
    const data = [c({ callDurationSecs: 5 }), c({ callDurationSecs: 45 }), c({ callDurationSecs: 90 }), c({ callDurationSecs: 200 }), c({ callDurationSecs: 400 })]
    const h = computeDurationHistogram(data)
    const get = (b: string) => h.find((x) => x.bucket === b)?.count
    expect(get('0–30s')).toBe(1)
    expect(get('30–60s')).toBe(1)
    expect(get('1–2min')).toBe(1)
    expect(get('2–5min')).toBe(1)
    expect(get('5min+')).toBe(1)
  })
})

describe('filterRecentCalls', () => {
  const DAY = 86400
  // Referenz = jüngster Anruf (t=1000000)
  const newest = 1_000_000
  const data = [
    c({ conversationId: 'now', startTimeUnixSecs: newest }),
    c({ conversationId: '12h', startTimeUnixSecs: newest - DAY / 2 }),
    c({ conversationId: '3d', startTimeUnixSecs: newest - 3 * DAY }),
    c({ conversationId: '10d', startTimeUnixSecs: newest - 10 * DAY }),
  ]

  it('leere Eingabe → leeres Ergebnis', () => {
    expect(filterRecentCalls([], 'day')).toEqual([])
    expect(filterRecentCalls([], 'week')).toEqual([])
  })

  it("'day' → nur Anrufe der letzten 24 h vor dem jüngsten Anruf", () => {
    const ids = filterRecentCalls(data, 'day').map((x) => x.conversationId)
    expect(ids).toEqual(['now', '12h'])
  })

  it("'week' → nur Anrufe der letzten 7 Tage vor dem jüngsten Anruf", () => {
    const ids = filterRecentCalls(data, 'week').map((x) => x.conversationId)
    expect(ids).toEqual(['now', '12h', '3d'])
  })

  it('sortiert absteigend (neueste zuerst)', () => {
    const shuffled = [data[2], data[0], data[1]]
    const ids = filterRecentCalls(shuffled, 'week').map((x) => x.conversationId)
    expect(ids).toEqual(['now', '12h', '3d'])
  })

  it('ignoriert Anrufe ohne Zeitstempel', () => {
    const withMissing = [...data, c({ conversationId: 'no-ts', startTimeUnixSecs: undefined })]
    const ids = filterRecentCalls(withMissing, 'week').map((x) => x.conversationId)
    expect(ids).not.toContain('no-ts')
  })
})
