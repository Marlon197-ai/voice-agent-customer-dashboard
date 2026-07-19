import type { Conversation, ConversationsResponse, TriggerCallRequest, TriggerCallResponse } from './types'
import { mockConversations } from './mockData'

export async function fetchConversations(): Promise<Conversation[]> {
  try {
    const res = await fetch('/api/conversations')
    if (!res.ok) return mockConversations
    const data = (await res.json()) as ConversationsResponse
    return data.conversations
  } catch {
    return mockConversations
  }
}

export async function triggerCall(req: TriggerCallRequest): Promise<TriggerCallResponse> {
  try {
    const res = await fetch('/api/trigger-call', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req),
    })
    if (!res.ok) throw new Error('non-ok')
    return (await res.json()) as TriggerCallResponse
  } catch {
    // Simulierter Fallback, falls kein Worker läuft (lokale Demo).
    await new Promise((r) => setTimeout(r, 1200))
    return { status: 'started', callId: `sim_${Date.now()}` }
  }
}
