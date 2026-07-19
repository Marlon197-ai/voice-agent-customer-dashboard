# Voice Agent Customer Dashboard — Design

**Datum:** 2026-07-17
**Status:** Genehmigt (Brainstorming)

## Ziel

Ein schlankes, modernes Demo-Dashboard für Kunden, das Nutzung und Statistiken
des ElevenLabs Voice Agents visuell aufbereitet. Datenquelle ist die bestehende
DynamoDB-Tabelle `ACM_DEMO_DB` (eu-central-1), gelesen über einen Cloudflare
Worker. Kein Login. Ein simulierter Button zum "Starten" des Voice Agents.

## Nicht-Ziele (YAGNI)

- Kein Login / keine Auth im Code (ZTNA über Cloudflare Access, außerhalb des Codes).
- Kein echter ElevenLabs-Call — der Trigger ist rein simuliert.
- Keine Anruf-Liste / Transkript-Detailansicht, keine Zeitreihe, keine Filter.

## Architektur

- **Frontend:** React + TypeScript + Vite (SPA). Charts mit **Recharts**.
  Datenabruf/Caching mit **@tanstack/react-query**.
- **Backend:** **Cloudflare Worker** als Read-only-API.
- **Deployment:** Ein `wrangler`-Projekt, das die statischen SPA-Assets (Vite-Build)
  und den Worker zusammen ausliefert. ZTNA-Schutz über Cloudflare Access (Konfiguration
  außerhalb des Codes).

### Worker-Endpunkte

- `GET /api/conversations`
  - Scannt DynamoDB `ACM_DEMO_DB` via AWS SigV4 (Credentials als Wrangler-Secrets:
    `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, Region `eu-central-1`).
  - Liefert normalisiertes JSON-Array von Konversationen (DynamoDB-Attributtypen
    werden zu einfachen JS-Werten entpackt).
- `POST /api/trigger-call`
  - **Simuliert** — kein echter ElevenLabs-Aufruf. Nimmt `{ name, phone }` entgegen,
    wartet kurz, gibt `{ status: "started", callId: <fake> }` zurück.

### Datenmodell (pro Konversation, aus `ACM_DEMO_DB`)

Relevante Felder für das Dashboard:

| Feld | Typ | Verwendung |
|------|-----|-----------|
| `conversation_id` | string | Eindeutige ID |
| `agent_id` | string | (optional) |
| `status` | string | z. B. "done" |
| `call_duration_secs` | number | Dauer-Histogramm, Ø-Dauer |
| `start_time_unix_secs` | number | (nur intern, Sortierung) |
| `cost` | number | Gesamtkosten-KPI |
| `call_successful` | string | "success"/… → Erfolgsquote-Donut |
| `transcript_summary` | string | (aktuell nicht angezeigt) |

## UI — Eine Seite

Aufbau von oben nach unten:

1. **Header** — Produkttitel + Button **"Voice Agent starten"** (öffnet Modal).
2. **KPI-Kacheln** — vier Tiles:
   - Anrufe gesamt (Anzahl Items)
   - Ø-Anrufdauer (Mittel von `call_duration_secs`)
   - Gesamtkosten (Summe `cost`)
   - Erfolgsquote (% `call_successful == "success"`)
3. **Erfolg & Dauer** (inhaltlicher Fokus):
   - **Donut** — Erfolgsquote / Verteilung von `call_successful`.
   - **Balken-Histogramm** — Verteilung der Anrufdauer (Buckets, z. B. 0–30s,
     30–60s, 1–2min, 2–5min, 5min+).

### Trigger-Modal (simuliert)

- Formular: **Name** + **Telefonnummer**.
- "Anruf starten" → Ladezustand (Spinner) → `POST /api/trigger-call` (simuliert)
  → Erfolgs-Toast/-Meldung.
- In der UI klar als **Demo/Simulation** gekennzeichnet.

## Datenfluss

1. SPA lädt beim Start `GET /api/conversations` (via React Query).
2. Worker liest echte DynamoDB-Daten, normalisiert, liefert JSON.
3. Frontend aggregiert KPIs & Chart-Daten **clientseitig** (reine Funktionen,
   testbar).
4. **Fehlerfall:** freundliche Fehlermeldung + Retry-Button.
5. **Lokaler Dev-Fallback:** Ist die Worker-API nicht erreichbar (lokale Entwicklung),
   nutzt das Frontend eingebettete **Mock-Daten** (gleiche Form wie die API), damit die
   UI immer demofähig ist.

## Design-Sprache

Modern, minimal, interaktiv. Konkrete visuelle Ausgestaltung (Typografie, Farben,
Spacing) erfolgt in der Implementierung mit der `frontend-design`-Skill. Charts:
klare Farbcodierung, Hover-Tooltips, responsives Layout.

## Komponenten (Frontend, je eine klare Aufgabe)

- `api/client.ts` — Fetch-Wrapper für Worker-Endpunkte + Typen; Mock-Fallback.
- `lib/aggregate.ts` — reine Aggregationsfunktionen (KPIs, Donut-Daten, Histogramm-Buckets).
- `components/KpiTiles.tsx` — KPI-Kacheln.
- `components/SuccessDonut.tsx` — Erfolgs-Donut.
- `components/DurationHistogram.tsx` — Dauer-Histogramm.
- `components/TriggerModal.tsx` — simuliertes Trigger-Formular.
- `App.tsx` — Layout, Datenladen, Fehler-/Ladezustände.

## Worker (Backend, je eine klare Aufgabe)

- `worker/index.ts` — Routing der zwei Endpunkte.
- `worker/dynamo.ts` — DynamoDB-Scan via SigV4, Entpacken der Attributtypen.

## Tests

- `lib/aggregate.ts` — Unit-Tests für KPI-Berechnung, Donut- und Histogramm-Aggregation
  (inkl. Randfälle: leere Daten, fehlende Felder).
- DynamoDB-Entpacken (`worker/dynamo.ts`) — Unit-Test der Normalisierung.

## Offene Annahmen (Standard, falls nicht widersprochen)

- Worker liest DynamoDB per **Scan** (kleine Demo-Tabelle).
- AWS-Credentials als Wrangler-Secrets, nicht im Repo.
