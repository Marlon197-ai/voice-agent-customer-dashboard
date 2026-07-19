import { scanConversations } from './dynamo'

export interface Env {
  AWS_ACCESS_KEY_ID: string
  AWS_SECRET_ACCESS_KEY: string
  AWS_REGION: string
  TABLE_NAME: string
  ASSETS: { fetch: (req: Request) => Promise<Response> }
}

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/conversations' && request.method === 'GET') {
      try {
        const conversations = await scanConversations(env)
        return json({ conversations })
      } catch (e) {
        return json({ error: (e as Error).message }, 502)
      }
    }

    if (url.pathname === '/api/trigger-call' && request.method === 'POST') {
      // Simuliert — KEIN echter ElevenLabs-Aufruf.
      const body = (await request.json().catch(() => ({}))) as { name?: string; phone?: string }
      return json({ status: 'started', callId: `sim_${Date.now()}`, echo: body })
    }

    // Statische SPA-Assets (SPA-Fallback via wrangler.toml).
    return env.ASSETS.fetch(request)
  },
}
