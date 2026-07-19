import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchConversations } from './client'
import { mockConversations } from './mockData'

afterEach(() => vi.restoreAllMocks())

describe('fetchConversations', () => {
  it('liefert API-Daten bei OK-Antwort', async () => {
    const fake = [{ conversationId: 'a', callDurationSecs: 1, cost: 1, callSuccessful: 'success' }]
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ conversations: fake }), { status: 200 })))
    const r = await fetchConversations()
    expect(r).toEqual(fake)
  })
  it('fällt bei Fehler auf Mock-Daten zurück', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('network') }))
    const r = await fetchConversations()
    expect(r).toEqual(mockConversations)
  })
})
