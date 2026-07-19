import { AwsClient } from 'aws4fetch'
import type { Conversation } from '../src/api/types'

type Attr = { S?: string; N?: string } | undefined

const s = (a: Attr, d = ''): string => (a && a.S !== undefined ? a.S : d)
const n = (a: Attr, d = 0): number => (a && a.N !== undefined ? Number(a.N) : d)

export function unmarshallItem(item: Record<string, Attr>): Conversation {
  return {
    conversationId: s(item.conversation_id, s(item.id)),
    agentId: s(item.agent_id) || undefined,
    status: s(item.status) || undefined,
    callDurationSecs: n(item.call_duration_secs),
    startTimeUnixSecs: n(item.start_time_unix_secs) || undefined,
    cost: n(item.cost),
    callSuccessful: s(item.call_successful, 'unknown'),
    transcriptSummary: s(item.transcript_summary) || undefined,
  }
}

export type DynamoEnv = {
  AWS_ACCESS_KEY_ID: string
  AWS_SECRET_ACCESS_KEY: string
  AWS_REGION: string
  TABLE_NAME: string
}

export async function scanConversations(env: DynamoEnv): Promise<Conversation[]> {
  const client = new AwsClient({
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    region: env.AWS_REGION,
    service: 'dynamodb',
  })
  const res = await client.fetch(`https://dynamodb.${env.AWS_REGION}.amazonaws.com/`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-amz-json-1.0',
      'x-amz-target': 'DynamoDB_20120810.Scan',
    },
    body: JSON.stringify({ TableName: env.TABLE_NAME }),
  })
  if (!res.ok) {
    throw new Error(`DynamoDB Scan fehlgeschlagen: ${res.status}`)
  }
  const data = (await res.json()) as { Items?: Record<string, Attr>[] }
  return (data.Items ?? []).map(unmarshallItem)
}
