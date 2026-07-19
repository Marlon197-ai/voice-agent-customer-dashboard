export type Conversation = {
  conversationId: string
  agentId?: string
  status?: string
  callDurationSecs: number
  startTimeUnixSecs?: number
  cost: number
  callSuccessful: string // z. B. "success" | "failure" | "unknown"
  transcriptSummary?: string
}

export type ConversationsResponse = {
  conversations: Conversation[]
}

export type TriggerCallRequest = {
  name: string
  phone: string
}

export type TriggerCallResponse = {
  status: 'started'
  callId: string
}
