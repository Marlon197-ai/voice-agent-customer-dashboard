import { describe, it, expect } from 'vitest'
import { unmarshallItem } from './dynamo'

describe('unmarshallItem', () => {
  it('entpackt DynamoDB-Attributtypen', () => {
    const raw = {
      conversation_id: { S: 'conv_1' },
      agent_id: { S: 'agent_1' },
      status: { S: 'done' },
      call_duration_secs: { N: '95' },
      start_time_unix_secs: { N: '1752537480' },
      cost: { N: '300' },
      call_successful: { S: 'success' },
      transcript_summary: { S: 'Zusammenfassung' },
    }
    expect(unmarshallItem(raw)).toEqual({
      conversationId: 'conv_1',
      agentId: 'agent_1',
      status: 'done',
      callDurationSecs: 95,
      startTimeUnixSecs: 1752537480,
      cost: 300,
      callSuccessful: 'success',
      transcriptSummary: 'Zusammenfassung',
    })
  })

  it('setzt sinnvolle Defaults bei fehlenden Feldern', () => {
    const r = unmarshallItem({ conversation_id: { S: 'c' } })
    expect(r.conversationId).toBe('c')
    expect(r.callDurationSecs).toBe(0)
    expect(r.cost).toBe(0)
    expect(r.callSuccessful).toBe('unknown')
  })

  it('nutzt id als Fallback für conversationId', () => {
    const r = unmarshallItem({ id: { S: 'pk_1' } })
    expect(r.conversationId).toBe('pk_1')
  })
})
