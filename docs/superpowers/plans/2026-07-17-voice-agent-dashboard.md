# Voice Agent Customer Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein schlankes React/TS/Vite-Demo-Dashboard, das Voice-Agent-Statistiken aus DynamoDB (via Cloudflare Worker) visualisiert und einen simulierten "Voice Agent starten"-Button bietet.

**Architecture:** Vite-SPA (React + TS) mit Recharts-Diagrammen und React Query. Ein Cloudflare Worker liefert statische Assets aus und stellt zwei API-Endpunkte bereit: `GET /api/conversations` (DynamoDB-Scan via SigV4) und `POST /api/trigger-call` (simuliert). KPIs und Chart-Daten werden clientseitig aus reinen, getesteten Funktionen aggregiert.

**Tech Stack:** React 18, TypeScript, Vite, Recharts, @tanstack/react-query, Vitest, Cloudflare Workers (wrangler), aws4fetch (SigV4).

## Global Constraints

- Sprache der UI-Texte: **Deutsch**.
- **Kein Login / keine Auth im Code** (ZTNA über Cloudflare Access, außerhalb des Codes).
- Der Trigger-Button ruft **NICHT** die echte ElevenLabs-API auf — rein simuliert.
- AWS-Region der DynamoDB-Tabelle: `eu-central-1`, Tabelle `ACM_DEMO_DB`, Partition Key `id`.
- AWS-Credentials **niemals** im Repo — nur als Wrangler-Secrets (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`).
- Package-Manager: **npm**.
- Node-Version: **>= 20** (Vite 5 / wrangler).
- Alle neuen Frontend-Aggregationslogiken müssen reine, getestete Funktionen sein.
- Projekt-Root für die App: `dashboard/` (innerhalb `Customer Dashbaoard/`).

---

### Task 1: Projekt-Scaffold (Vite React-TS)

**Files:**
- Create: `dashboard/package.json`
- Create: `dashboard/tsconfig.json`, `dashboard/tsconfig.node.json`
- Create: `dashboard/vite.config.ts`
- Create: `dashboard/index.html`
- Create: `dashboard/src/main.tsx`
- Create: `dashboard/src/App.tsx` (Platzhalter)
- Create: `dashboard/.gitignore`

**Interfaces:**
- Consumes: nichts.
- Produces: lauffähiges Vite-Projekt (`npm run dev`, `npm run build`, `npm run test`).

- [ ] **Step 1: Vite-Projekt anlegen**

Im Ordner `Customer Dashbaoard/` ausführen:

```bash
npm create vite@latest dashboard -- --template react-ts
cd dashboard
npm install
```

- [ ] **Step 2: Abhängigkeiten installieren**

```bash
npm install recharts @tanstack/react-query aws4fetch
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Test-Setup in `vite.config.ts` ergänzen**

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
```

- [ ] **Step 4: Test-Setup-Datei anlegen**

Create `dashboard/src/test/setup.ts`:

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Test-Script in `package.json` ergänzen**

In `dashboard/package.json` unter `"scripts"`:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 6: Smoke-Test schreiben**

Create `dashboard/src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import App from './App'

test('rendert den Dashboard-Titel', () => {
  render(<App />)
  expect(screen.getByText(/Voice Agent/i)).toBeInTheDocument()
})
```

- [ ] **Step 7: `App.tsx` Platzhalter**

Replace `dashboard/src/App.tsx`:

```tsx
export default function App() {
  return <h1>Voice Agent Dashboard</h1>
}
```

- [ ] **Step 8: Tests laufen lassen**

Run: `npm run test`
Expected: PASS (1 Test).

- [ ] **Step 9: Build prüfen**

Run: `npm run build`
Expected: Erfolgreicher Build ohne TS-Fehler.

---

### Task 2: Domänen-Typen & Mock-Daten

**Files:**
- Create: `dashboard/src/api/types.ts`
- Create: `dashboard/src/api/mockData.ts`

**Interfaces:**
- Produces:
  - `type Conversation = { conversationId: string; agentId?: string; status?: string; callDurationSecs: number; startTimeUnixSecs?: number; cost: number; callSuccessful: string; transcriptSummary?: string }`
  - `const mockConversations: Conversation[]` (mind. 12 realistische Einträge, gemischte `callSuccessful`-Werte und Dauern).

- [ ] **Step 1: Typen definieren**

Create `dashboard/src/api/types.ts`:

```ts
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
```

- [ ] **Step 2: Mock-Daten anlegen**

Create `dashboard/src/api/mockData.ts` mit mind. 12 Einträgen, z. B.:

```ts
import type { Conversation } from './types'

export const mockConversations: Conversation[] = [
  { conversationId: 'conv_001', agentId: 'agent_123', status: 'done', callDurationSecs: 25, startTimeUnixSecs: 1752537480, cost: 120, callSuccessful: 'success', transcriptSummary: 'Terminbuchung erfolgreich.' },
  { conversationId: 'conv_002', agentId: 'agent_123', status: 'done', callDurationSecs: 95, startTimeUnixSecs: 1752541000, cost: 300, callSuccessful: 'success', transcriptSummary: 'Rückfrage zu Öffnungszeiten.' },
  { conversationId: 'conv_003', agentId: 'agent_123', status: 'done', callDurationSecs: 12, startTimeUnixSecs: 1752544000, cost: 60, callSuccessful: 'failure', transcriptSummary: 'Abbruch durch Anrufer.' },
  { conversationId: 'conv_004', agentId: 'agent_123', status: 'done', callDurationSecs: 140, startTimeUnixSecs: 1752547000, cost: 420, callSuccessful: 'success', transcriptSummary: 'Beschwerde aufgenommen.' },
  { conversationId: 'conv_005', agentId: 'agent_123', status: 'done', callDurationSecs: 320, startTimeUnixSecs: 1752550000, cost: 900, callSuccessful: 'success', transcriptSummary: 'Ausführliche Beratung.' },
  { conversationId: 'conv_006', agentId: 'agent_123', status: 'done', callDurationSecs: 45, startTimeUnixSecs: 1752553000, cost: 150, callSuccessful: 'failure', transcriptSummary: 'Falsche Nummer.' },
  { conversationId: 'conv_007', agentId: 'agent_123', status: 'done', callDurationSecs: 78, startTimeUnixSecs: 1752556000, cost: 240, callSuccessful: 'success', transcriptSummary: 'Bestellung aufgenommen.' },
  { conversationId: 'conv_008', agentId: 'agent_123', status: 'done', callDurationSecs: 200, startTimeUnixSecs: 1752559000, cost: 610, callSuccessful: 'success', transcriptSummary: 'Vertragsverlängerung.' },
  { conversationId: 'conv_009', agentId: 'agent_123', status: 'done', callDurationSecs: 18, startTimeUnixSecs: 1752562000, cost: 90, callSuccessful: 'unknown', transcriptSummary: 'Verbindung abgebrochen.' },
  { conversationId: 'conv_010', agentId: 'agent_123', status: 'done', callDurationSecs: 110, startTimeUnixSecs: 1752565000, cost: 330, callSuccessful: 'success', transcriptSummary: 'Support-Anfrage gelöst.' },
  { conversationId: 'conv_011', agentId: 'agent_123', status: 'done', callDurationSecs: 260, startTimeUnixSecs: 1752568000, cost: 780, callSuccessful: 'success', transcriptSummary: 'Onboarding-Gespräch.' },
  { conversationId: 'conv_012', agentId: 'agent_123', status: 'done', callDurationSecs: 55, startTimeUnixSecs: 1752571000, cost: 165, callSuccessful: 'failure', transcriptSummary: 'Kein Interesse.' },
]
```

- [ ] **Step 3: TS-Kompilierung prüfen**

Run: `npx tsc --noEmit`
Expected: Keine Fehler.

- [ ] **Step 4: Commit**

```bash
git add dashboard/src/api/types.ts dashboard/src/api/mockData.ts
git commit -m "feat: Domänen-Typen und Mock-Daten"
```

---

### Task 3: Aggregationsfunktionen (rein, getestet)

**Files:**
- Create: `dashboard/src/lib/aggregate.ts`
- Test: `dashboard/src/lib/aggregate.test.ts`

**Interfaces:**
- Consumes: `Conversation` aus `../api/types`.
- Produces:
  - `computeKpis(convs: Conversation[]): { total: number; avgDurationSecs: number; totalCost: number; successRate: number }` — `successRate` als Anteil 0..1; leere Eingabe → alle 0.
  - `computeSuccessBreakdown(convs: Conversation[]): { label: string; value: number }[]` — gruppiert nach `callSuccessful`.
  - `computeDurationHistogram(convs: Conversation[]): { bucket: string; count: number }[]` — feste Buckets: `'0–30s'`, `'30–60s'`, `'1–2min'`, `'2–5min'`, `'5min+'`.

- [ ] **Step 1: Failing tests schreiben**

Create `dashboard/src/lib/aggregate.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { computeKpis, computeSuccessBreakdown, computeDurationHistogram } from './aggregate'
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
    expect(r.find(x => x.label === 'success')?.value).toBe(2)
    expect(r.find(x => x.label === 'failure')?.value).toBe(1)
  })
})

describe('computeDurationHistogram', () => {
  it('ordnet Dauern den richtigen Buckets zu', () => {
    const data = [c({ callDurationSecs: 5 }), c({ callDurationSecs: 45 }), c({ callDurationSecs: 90 }), c({ callDurationSecs: 200 }), c({ callDurationSecs: 400 })]
    const h = computeDurationHistogram(data)
    const get = (b: string) => h.find(x => x.bucket === b)?.count
    expect(get('0–30s')).toBe(1)
    expect(get('30–60s')).toBe(1)
    expect(get('1–2min')).toBe(1)
    expect(get('2–5min')).toBe(1)
    expect(get('5min+')).toBe(1)
  })
})
```

- [ ] **Step 2: Tests laufen → FAIL**

Run: `npm run test`
Expected: FAIL ("computeKpis is not a function" o. ä.).

- [ ] **Step 3: Implementierung schreiben**

Create `dashboard/src/lib/aggregate.ts`:

```ts
import type { Conversation } from '../api/types'

export function computeKpis(convs: Conversation[]) {
  const total = convs.length
  if (total === 0) return { total: 0, avgDurationSecs: 0, totalCost: 0, successRate: 0 }
  const totalDuration = convs.reduce((s, c) => s + (c.callDurationSecs || 0), 0)
  const totalCost = convs.reduce((s, c) => s + (c.cost || 0), 0)
  const successes = convs.filter(c => c.callSuccessful === 'success').length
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
  { bucket: '0–30s', test: s => s < 30 },
  { bucket: '30–60s', test: s => s >= 30 && s < 60 },
  { bucket: '1–2min', test: s => s >= 60 && s < 120 },
  { bucket: '2–5min', test: s => s >= 120 && s < 300 },
  { bucket: '5min+', test: s => s >= 300 },
]

export function computeDurationHistogram(convs: Conversation[]) {
  return BUCKETS.map(({ bucket, test }) => ({
    bucket,
    count: convs.filter(c => test(c.callDurationSecs || 0)).length,
  }))
}
```

- [ ] **Step 4: Tests laufen → PASS**

Run: `npm run test`
Expected: PASS (alle Aggregations-Tests).

- [ ] **Step 5: Commit**

```bash
git add dashboard/src/lib/aggregate.ts dashboard/src/lib/aggregate.test.ts
git commit -m "feat: getestete Aggregationsfunktionen für KPIs und Charts"
```

---

### Task 4: API-Client mit Mock-Fallback

**Files:**
- Create: `dashboard/src/api/client.ts`
- Test: `dashboard/src/api/client.test.ts`

**Interfaces:**
- Consumes: Typen aus `./types`, `mockConversations` aus `./mockData`.
- Produces:
  - `fetchConversations(): Promise<Conversation[]>` — GET `/api/conversations`; bei Netzwerkfehler oder non-OK-Antwort → `mockConversations` (Dev-Fallback).
  - `triggerCall(req: TriggerCallRequest): Promise<TriggerCallResponse>` — POST `/api/trigger-call`; bei Fehler → simulierte Erfolgsantwort nach kurzer Verzögerung.

- [ ] **Step 1: Failing test schreiben**

Create `dashboard/src/api/client.test.ts`:

```ts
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
```

- [ ] **Step 2: Tests laufen → FAIL**

Run: `npm run test`
Expected: FAIL ("fetchConversations is not a function").

- [ ] **Step 3: Implementierung schreiben**

Create `dashboard/src/api/client.ts`:

```ts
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
    await new Promise(r => setTimeout(r, 1200))
    return { status: 'started', callId: `sim_${Date.now()}` }
  }
}
```

- [ ] **Step 4: Tests laufen → PASS**

Run: `npm run test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add dashboard/src/api/client.ts dashboard/src/api/client.test.ts
git commit -m "feat: API-Client mit Mock-Fallback"
```

---

### Task 5: Chart- und KPI-Komponenten

**Files:**
- Create: `dashboard/src/components/KpiTiles.tsx`
- Create: `dashboard/src/components/SuccessDonut.tsx`
- Create: `dashboard/src/components/DurationHistogram.tsx`
- Test: `dashboard/src/components/KpiTiles.test.tsx`

**Interfaces:**
- Consumes: `computeKpis`, `computeSuccessBreakdown`, `computeDurationHistogram`, `Conversation`.
- Produces (Props):
  - `KpiTiles({ conversations }: { conversations: Conversation[] })`
  - `SuccessDonut({ conversations }: { conversations: Conversation[] })`
  - `DurationHistogram({ conversations }: { conversations: Conversation[] })`

- [ ] **Step 1: Failing test für KpiTiles**

Create `dashboard/src/components/KpiTiles.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { KpiTiles } from './KpiTiles'
import type { Conversation } from '../api/types'

const data: Conversation[] = [
  { conversationId: 'a', callDurationSecs: 10, cost: 100, callSuccessful: 'success' },
  { conversationId: 'b', callDurationSecs: 30, cost: 200, callSuccessful: 'failure' },
]

test('zeigt die Gesamtanzahl der Anrufe', () => {
  render(<KpiTiles conversations={data} />)
  expect(screen.getByText('2')).toBeInTheDocument()
})
```

- [ ] **Step 2: Test laufen → FAIL**

Run: `npm run test`
Expected: FAIL ("Cannot find module './KpiTiles'").

- [ ] **Step 3: KpiTiles implementieren**

Create `dashboard/src/components/KpiTiles.tsx`:

```tsx
import type { Conversation } from '../api/types'
import { computeKpis } from '../lib/aggregate'

function formatDuration(secs: number): string {
  if (secs < 60) return `${secs}s`
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}m ${s}s`
}

export function KpiTiles({ conversations }: { conversations: Conversation[] }) {
  const k = computeKpis(conversations)
  const tiles = [
    { label: 'Anrufe gesamt', value: String(k.total) },
    { label: 'Ø Anrufdauer', value: formatDuration(k.avgDurationSecs) },
    { label: 'Gesamtkosten', value: `${k.totalCost} Credits` },
    { label: 'Erfolgsquote', value: `${Math.round(k.successRate * 100)}%` },
  ]
  return (
    <div className="kpi-grid">
      {tiles.map(t => (
        <div className="kpi-tile" key={t.label}>
          <div className="kpi-value">{t.value}</div>
          <div className="kpi-label">{t.label}</div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: SuccessDonut implementieren**

Create `dashboard/src/components/SuccessDonut.tsx`:

```tsx
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import type { Conversation } from '../api/types'
import { computeSuccessBreakdown } from '../lib/aggregate'

const COLORS: Record<string, string> = {
  success: '#22c55e',
  failure: '#ef4444',
  unknown: '#94a3b8',
}

const LABELS: Record<string, string> = {
  success: 'Erfolgreich',
  failure: 'Fehlgeschlagen',
  unknown: 'Unbekannt',
}

export function SuccessDonut({ conversations }: { conversations: Conversation[] }) {
  const data = computeSuccessBreakdown(conversations).map(d => ({
    name: LABELS[d.label] ?? d.label,
    key: d.label,
    value: d.value,
  }))
  return (
    <div className="card">
      <h3 className="card-title">Erfolgsquote</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
            {data.map(d => (
              <Cell key={d.key} fill={COLORS[d.key] ?? '#94a3b8'} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 5: DurationHistogram implementieren**

Create `dashboard/src/components/DurationHistogram.tsx`:

```tsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { Conversation } from '../api/types'
import { computeDurationHistogram } from '../lib/aggregate'

export function DurationHistogram({ conversations }: { conversations: Conversation[] }) {
  const data = computeDurationHistogram(conversations)
  return (
    <div className="card">
      <h3 className="card-title">Verteilung der Anrufdauer</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="bucket" tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
          <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 6: Tests laufen → PASS**

Run: `npm run test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add dashboard/src/components/
git commit -m "feat: KPI-Kacheln, Erfolgs-Donut und Dauer-Histogramm"
```

---

### Task 6: Trigger-Modal (simuliert)

**Files:**
- Create: `dashboard/src/components/TriggerModal.tsx`
- Test: `dashboard/src/components/TriggerModal.test.tsx`

**Interfaces:**
- Consumes: `triggerCall` aus `../api/client`.
- Produces: `TriggerModal({ open, onClose }: { open: boolean; onClose: () => void })` — Formular mit Name + Telefonnummer, "Anruf starten"-Button, Ladezustand, Erfolgsmeldung. Zeigt sichtbaren Demo-Hinweis.

- [ ] **Step 1: Failing test schreiben**

Create `dashboard/src/components/TriggerModal.test.tsx`:

```tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { TriggerModal } from './TriggerModal'
import { vi } from 'vitest'

test('zeigt Erfolgsmeldung nach simuliertem Start', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('no worker') }))
  render(<TriggerModal open onClose={() => {}} />)
  fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: 'Max' } })
  fireEvent.change(screen.getByLabelText(/Telefon/i), { target: { value: '+49123' } })
  fireEvent.click(screen.getByRole('button', { name: /Anruf starten/i }))
  await waitFor(() => expect(screen.getByText(/gestartet/i)).toBeInTheDocument(), { timeout: 3000 })
})
```

- [ ] **Step 2: Test laufen → FAIL**

Run: `npm run test`
Expected: FAIL ("Cannot find module './TriggerModal'").

- [ ] **Step 3: Implementierung schreiben**

Create `dashboard/src/components/TriggerModal.tsx`:

```tsx
import { useState } from 'react'
import { triggerCall } from '../api/client'

type Status = 'idle' | 'loading' | 'done'

export function TriggerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  if (!open) return null

  async function handleStart(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    await triggerCall({ name, phone })
    setStatus('done')
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-badge">Demo · Simulation</div>
        <h2>Voice Agent starten</h2>
        {status === 'done' ? (
          <div className="modal-success">
            <p>Anruf an <strong>{name || 'den Kontakt'}</strong> wurde (simuliert) <strong>gestartet</strong>.</p>
            <button className="btn" onClick={onClose}>Schließen</button>
          </div>
        ) : (
          <form onSubmit={handleStart}>
            <label>
              Name
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Max Mustermann" />
            </label>
            <label>
              Telefonnummer
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+49 …" />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={status === 'loading'}>Abbrechen</button>
              <button type="submit" className="btn" disabled={status === 'loading'}>
                {status === 'loading' ? 'Wird gestartet…' : 'Anruf starten'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Test laufen → PASS**

Run: `npm run test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add dashboard/src/components/TriggerModal.tsx dashboard/src/components/TriggerModal.test.tsx
git commit -m "feat: simuliertes Trigger-Modal"
```

---

### Task 7: App-Zusammenbau, Layout & Styling

**Files:**
- Modify: `dashboard/src/App.tsx`
- Modify: `dashboard/src/main.tsx`
- Create: `dashboard/src/App.css`
- Create: `dashboard/src/index.css` (falls nicht vorhanden, sonst modify)

**Interfaces:**
- Consumes: `fetchConversations`, alle Komponenten, React Query.
- Produces: vollständige Dashboard-Seite mit Lade-/Fehlerzuständen.

> **Design-Hinweis für den Implementierer:** Vor dem Styling die `frontend-design`-Skill einlesen und anwenden (modern, minimal, interaktiv). Das untenstehende CSS ist eine funktionierende, saubere Basis — die Skill dient der visuellen Verfeinerung (Typografie, Farb-/Spacing-System, Feinschliff), ohne die Struktur zu ändern.

- [ ] **Step 1: React Query Provider in `main.tsx`**

Replace `dashboard/src/main.tsx`:

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
)
```

- [ ] **Step 2: `App.tsx` zusammenbauen**

Replace `dashboard/src/App.tsx`:

```tsx
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchConversations } from './api/client'
import { KpiTiles } from './components/KpiTiles'
import { SuccessDonut } from './components/SuccessDonut'
import { DurationHistogram } from './components/DurationHistogram'
import { TriggerModal } from './components/TriggerModal'
import './App.css'

export default function App() {
  const [modalOpen, setModalOpen] = useState(false)
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['conversations'],
    queryFn: fetchConversations,
  })

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 className="title">Voice Agent Dashboard</h1>
          <p className="subtitle">Nutzung & Statistiken deines Voice Agents</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Voice Agent starten
        </button>
      </header>

      <main className="content">
        {isLoading && <div className="state">Lade Daten…</div>}
        {isError && (
          <div className="state state-error">
            Daten konnten nicht geladen werden.
            <button className="btn" onClick={() => refetch()}>Erneut versuchen</button>
          </div>
        )}
        {data && (
          <>
            <KpiTiles conversations={data} />
            <section className="charts">
              <SuccessDonut conversations={data} />
              <DurationHistogram conversations={data} />
            </section>
          </>
        )}
      </main>

      <TriggerModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
```

- [ ] **Step 3: Basis-Styling `index.css`**

Replace `dashboard/src/index.css`:

```css
:root {
  --bg: #0b0f1a;
  --surface: #131a2a;
  --surface-2: #1a2337;
  --text: #e7ecf5;
  --muted: #93a0b8;
  --primary: #6366f1;
  --border: #26314a;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); }
```

- [ ] **Step 4: Layout-Styling `App.css`**

Create `dashboard/src/App.css`:

```css
.page { max-width: 1100px; margin: 0 auto; padding: 32px 24px; }

.header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 32px; gap: 16px; flex-wrap: wrap;
}
.title { font-size: 26px; font-weight: 700; margin: 0; letter-spacing: -0.02em; }
.subtitle { color: var(--muted); margin: 4px 0 0; font-size: 14px; }

.btn {
  border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
  padding: 10px 16px; border-radius: 10px; font-size: 14px; cursor: pointer;
  transition: transform .08s ease, background .15s ease;
}
.btn:hover { background: #212c45; }
.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: .6; cursor: not-allowed; }
.btn-primary { background: var(--primary); border-color: var(--primary); color: #fff; font-weight: 600; }
.btn-primary:hover { background: #5457e5; }
.btn-ghost { background: transparent; }

.kpi-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px;
}
.kpi-tile {
  background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px;
}
.kpi-value { font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
.kpi-label { color: var(--muted); font-size: 13px; margin-top: 6px; }

.charts { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px;
}
.card-title { font-size: 15px; font-weight: 600; margin: 0 0 8px; }

.state { padding: 40px; text-align: center; color: var(--muted); }
.state-error { color: #fca5a5; display: flex; flex-direction: column; gap: 12px; align-items: center; }

.modal-backdrop {
  position: fixed; inset: 0; background: rgba(3,6,15,.6); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 50;
}
.modal {
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
  padding: 24px; width: 100%; max-width: 420px;
}
.modal h2 { margin: 8px 0 16px; font-size: 20px; }
.modal-badge {
  display: inline-block; font-size: 11px; text-transform: uppercase; letter-spacing: .06em;
  color: var(--primary); background: rgba(99,102,241,.12); padding: 4px 10px; border-radius: 999px;
}
.modal label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 12px; }
.modal input {
  display: block; width: 100%; margin-top: 6px; padding: 10px 12px; border-radius: 10px;
  border: 1px solid var(--border); background: var(--surface-2); color: var(--text); font-size: 14px;
}
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
.modal-success { display: flex; flex-direction: column; gap: 16px; }

@media (max-width: 780px) {
  .kpi-grid { grid-template-columns: repeat(2, 1fr); }
  .charts { grid-template-columns: 1fr; }
}
```

- [ ] **Step 5: Smoke-Test aktualisieren**

Der bestehende `App.test.tsx` erwartet `/Voice Agent/i` — bleibt gültig. Falls React Query fehlt, den Test in einen Provider wrappen:

Replace `dashboard/src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'

test('rendert den Dashboard-Titel', () => {
  const qc = new QueryClient()
  render(
    <QueryClientProvider client={qc}>
      <App />
    </QueryClientProvider>
  )
  expect(screen.getByText(/Voice Agent Dashboard/i)).toBeInTheDocument()
})
```

- [ ] **Step 6: Tests + Build**

Run: `npm run test && npm run build`
Expected: Alle Tests PASS, Build erfolgreich.

- [ ] **Step 7: Visuelle Prüfung im Browser**

Run: `npm run dev`
Öffne die angezeigte URL. Erwartet: Dashboard mit KPI-Kacheln, Donut, Histogramm (Mock-Daten, da kein Worker läuft), funktionierendes Trigger-Modal.

- [ ] **Step 8: Commit**

```bash
git add dashboard/src/
git commit -m "feat: App-Layout, Datenladen und Styling"
```

---

### Task 8: Cloudflare Worker (Read-API + statische Assets)

**Files:**
- Create: `dashboard/worker/index.ts`
- Create: `dashboard/worker/dynamo.ts`
- Test: `dashboard/worker/dynamo.test.ts`
- Create: `dashboard/wrangler.toml`
- Modify: `dashboard/package.json` (Worker-Scripts)

**Interfaces:**
- Consumes: `aws4fetch` (SigV4), Vite-Build-Output in `dist/`.
- Produces:
  - `unmarshallItem(item: Record<string, any>): Conversation` — entpackt DynamoDB-Attributtypen zu `Conversation`.
  - Worker-`fetch`-Handler: `GET /api/conversations`, `POST /api/trigger-call`, sonst statische Assets.

- [ ] **Step 1: Failing test für Unmarshalling**

Create `dashboard/worker/dynamo.test.ts`:

```ts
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
})
```

- [ ] **Step 2: Test laufen → FAIL**

Run: `npm run test`
Expected: FAIL ("Cannot find module './dynamo'").

- [ ] **Step 3: `dynamo.ts` implementieren**

Create `dashboard/worker/dynamo.ts`:

```ts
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

export async function scanConversations(env: {
  AWS_ACCESS_KEY_ID: string
  AWS_SECRET_ACCESS_KEY: string
  AWS_REGION: string
  TABLE_NAME: string
}): Promise<Conversation[]> {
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
  if (!res.ok) throw new Error(`DynamoDB Scan fehlgeschlagen: ${res.status}`)
  const data = (await res.json()) as { Items?: Record<string, Attr>[] }
  return (data.Items ?? []).map(unmarshallItem)
}
```

- [ ] **Step 4: Test laufen → PASS**

Run: `npm run test`
Expected: PASS.

- [ ] **Step 5: Worker-Entry `index.ts` implementieren**

Create `dashboard/worker/index.ts`:

```ts
import { scanConversations } from './dynamo'

export interface Env {
  AWS_ACCESS_KEY_ID: string
  AWS_SECRET_ACCESS_KEY: string
  AWS_REGION: string
  TABLE_NAME: string
  ASSETS: { fetch: (req: Request) => Promise<Response> }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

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
      const body = await request.json().catch(() => ({})) as { name?: string; phone?: string }
      return json({ status: 'started', callId: `sim_${Date.now()}`, echo: body })
    }

    // Statische SPA-Assets (Fallback auf index.html via Wrangler-Config).
    return env.ASSETS.fetch(request)
  },
}
```

- [ ] **Step 6: `wrangler.toml` anlegen**

Create `dashboard/wrangler.toml`:

```toml
name = "voice-agent-dashboard"
main = "worker/index.ts"
compatibility_date = "2024-11-01"

[assets]
directory = "./dist"
binding = "ASSETS"
not_found_handling = "single-page-application"

[vars]
AWS_REGION = "eu-central-1"
TABLE_NAME = "ACM_DEMO_DB"

# Secrets (NICHT hier eintragen — via `wrangler secret put`):
#   AWS_ACCESS_KEY_ID
#   AWS_SECRET_ACCESS_KEY
```

- [ ] **Step 7: Worker-Scripts in `package.json`**

In `dashboard/package.json` unter `"scripts"` ergänzen:

```json
"cf:dev": "wrangler dev",
"cf:deploy": "npm run build && wrangler deploy"
```

Und `wrangler` als Dev-Dependency:

```bash
npm install -D wrangler
```

- [ ] **Step 8: TS-Check + Tests**

Run: `npm run test && npx tsc --noEmit`
Expected: PASS, keine TS-Fehler.

- [ ] **Step 9: Commit**

```bash
git add dashboard/worker/ dashboard/wrangler.toml dashboard/package.json
git commit -m "feat: Cloudflare Worker mit DynamoDB-Read-API und Trigger-Simulation"
```

---

### Task 9: README & Deployment-Doku

**Files:**
- Create: `dashboard/README.md`

**Interfaces:**
- Consumes: nichts.
- Produces: Doku für Dev, Test, Secrets, Deploy, ZTNA-Hinweis.

- [ ] **Step 1: README schreiben**

Create `dashboard/README.md`:

```markdown
# Voice Agent Customer Dashboard

Schlankes Demo-Dashboard (React + TS + Vite) für Voice-Agent-Statistiken aus
DynamoDB `ACM_DEMO_DB` (eu-central-1), ausgeliefert über einen Cloudflare Worker.

## Entwicklung

```bash
npm install
npm run dev      # Vite (nutzt Mock-Daten, kein Worker nötig)
npm run test     # Vitest
```

## Cloudflare Worker lokal

```bash
npm run build
npm run cf:dev   # Worker + gebaute Assets
```

## Secrets setzen (einmalig)

```bash
wrangler secret put AWS_ACCESS_KEY_ID
wrangler secret put AWS_SECRET_ACCESS_KEY
```

Die IAM-Credentials brauchen nur `dynamodb:Scan` auf Tabelle `ACM_DEMO_DB`.

## Deployment

```bash
npm run cf:deploy
```

## Zugriffsschutz (ZTNA)

Die App enthält **kein** Login. Der Zugriffsschutz erfolgt über **Cloudflare
Access** (Zero Trust) vor dem Worker — außerhalb dieses Codes konfiguriert.

## Hinweise

- Der "Voice Agent starten"-Button ist **simuliert** — es erfolgt kein echter
  ElevenLabs-Aufruf.
- Fällt die API aus, nutzt das Frontend eingebettete Mock-Daten, bleibt also demofähig.
```

- [ ] **Step 2: Commit**

```bash
git add dashboard/README.md
git commit -m "docs: README mit Dev-, Test- und Deploy-Anleitung"
```

---

## Self-Review

**Spec coverage:**
- Vite React-TS SPA → Task 1 ✓
- Datenquelle Cloudflare Worker → DynamoDB → Task 8 ✓
- KPI-Kacheln → Task 5 ✓
- Erfolgs-Donut + Dauer-Histogramm → Task 5 ✓
- Simuliertes Trigger-Modal (Name/Telefon) → Task 6 ✓
- Mock-Fallback → Task 2 + 4 ✓
- Clientseitige Aggregation, getestet → Task 3 ✓
- Fehler-/Ladezustände → Task 7 ✓
- Deployment/ZTNA-Doku → Task 9 ✓
- Kein Login, kein echter ElevenLabs-Call → durchgängig, Global Constraints ✓

**Placeholder scan:** Keine offenen TODO/TBD; alle Code-Schritte enthalten vollständigen Code.

**Type consistency:** `Conversation` einheitlich (camelCase) in types.ts, aggregate.ts, client.ts, components, dynamo.ts. Funktionsnamen konsistent: `computeKpis`, `computeSuccessBreakdown`, `computeDurationHistogram`, `fetchConversations`, `triggerCall`, `unmarshallItem`, `scanConversations`.
