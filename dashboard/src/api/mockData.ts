import type { Conversation } from './types'

// Zeitstempel sind bewusst über ~2 Wochen verteilt, damit der
// Tag-/Woche-Filter in der Demo sichtbar unterschiedliche Ergebnisse zeigt.
// Referenz "jetzt" für die Filter ist der jüngste Anruf (conv_014).
export const mockConversations: Conversation[] = [
  { conversationId: 'conv_014', agentId: 'agent_123', status: 'done', callDurationSecs: 40, startTimeUnixSecs: 1752577000, cost: 130, callSuccessful: 'success', transcriptSummary: 'Kurze Info-Anfrage.' },
  { conversationId: 'conv_013', agentId: 'agent_123', status: 'done', callDurationSecs: 165, startTimeUnixSecs: 1752569800, cost: 495, callSuccessful: 'success', transcriptSummary: 'Reklamation bearbeitet.' },
  { conversationId: 'conv_010', agentId: 'agent_123', status: 'done', callDurationSecs: 110, startTimeUnixSecs: 1752559000, cost: 330, callSuccessful: 'success', transcriptSummary: 'Support-Anfrage gelöst.' },
  { conversationId: 'conv_011', agentId: 'agent_123', status: 'done', callDurationSecs: 260, startTimeUnixSecs: 1752505000, cost: 780, callSuccessful: 'success', transcriptSummary: 'Onboarding-Gespräch.' },
  { conversationId: 'conv_012', agentId: 'agent_123', status: 'done', callDurationSecs: 55, startTimeUnixSecs: 1752483400, cost: 165, callSuccessful: 'failure', transcriptSummary: 'Kein Interesse.' },
  { conversationId: 'conv_009', agentId: 'agent_123', status: 'done', callDurationSecs: 18, startTimeUnixSecs: 1752393400, cost: 90, callSuccessful: 'unknown', transcriptSummary: 'Verbindung abgebrochen.' },
  { conversationId: 'conv_008', agentId: 'agent_123', status: 'done', callDurationSecs: 200, startTimeUnixSecs: 1752317800, cost: 610, callSuccessful: 'success', transcriptSummary: 'Vertragsverlängerung.' },
  { conversationId: 'conv_007', agentId: 'agent_123', status: 'done', callDurationSecs: 78, startTimeUnixSecs: 1752224200, cost: 240, callSuccessful: 'success', transcriptSummary: 'Bestellung aufgenommen.' },
  { conversationId: 'conv_006', agentId: 'agent_123', status: 'done', callDurationSecs: 45, startTimeUnixSecs: 1752145000, cost: 150, callSuccessful: 'failure', transcriptSummary: 'Falsche Nummer.' },
  { conversationId: 'conv_005', agentId: 'agent_123', status: 'done', callDurationSecs: 320, startTimeUnixSecs: 1752040600, cost: 900, callSuccessful: 'success', transcriptSummary: 'Ausführliche Beratung.' },
  { conversationId: 'conv_004', agentId: 'agent_123', status: 'done', callDurationSecs: 140, startTimeUnixSecs: 1751986600, cost: 420, callSuccessful: 'success', transcriptSummary: 'Beschwerde aufgenommen.' },
  { conversationId: 'conv_003', agentId: 'agent_123', status: 'done', callDurationSecs: 12, startTimeUnixSecs: 1751885800, cost: 60, callSuccessful: 'failure', transcriptSummary: 'Abbruch durch Anrufer.' },
  { conversationId: 'conv_002', agentId: 'agent_123', status: 'done', callDurationSecs: 95, startTimeUnixSecs: 1751799400, cost: 300, callSuccessful: 'success', transcriptSummary: 'Rückfrage zu Öffnungszeiten.' },
  { conversationId: 'conv_001', agentId: 'agent_123', status: 'done', callDurationSecs: 25, startTimeUnixSecs: 1751626600, cost: 120, callSuccessful: 'success', transcriptSummary: 'Terminbuchung erfolgreich.' },
]
