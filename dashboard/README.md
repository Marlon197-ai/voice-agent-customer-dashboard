# Voice Agent Customer Dashboard

Schlankes Demo-Dashboard (React + TypeScript + Vite) für die Nutzung und
Statistiken des ElevenLabs Voice Agents. Daten kommen aus der DynamoDB-Tabelle
`ACM_DEMO_DB` (eu-central-1), gelesen über einen Cloudflare Worker. Die App
enthält **kein** Login — der Zugriffsschutz erfolgt über Cloudflare Access (ZTNA).

## Was drin ist

- **KPI-Kacheln:** Anrufe gesamt, Ø-Anrufdauer, Verbrauch (Credits), Erfolgsquote.
- **Erfolgs-Donut:** Verteilung von `call_successful` (erfolgreich / fehlgeschlagen / unbekannt).
- **Dauer-Histogramm:** Verteilung der Anrufdauer über feste Buckets.
- **„Voice Agent starten"** (Modal, **simuliert**): Name + Telefonnummer → simulierter Start.
  Es wird **kein** echter ElevenLabs-Anruf ausgelöst.

## Entwicklung

```bash
npm install
npm run dev      # Vite-Dev-Server (nutzt Mock-Daten, kein Worker nötig)
npm run test     # Vitest (12 Tests)
npm run build    # Typecheck + Produktions-Build nach dist/
```

Ohne laufenden Worker fällt das Frontend automatisch auf eingebettete Mock-Daten
zurück, bleibt also jederzeit demofähig.

## Cloudflare Worker lokal

```bash
npm run build
npm run cf:dev   # Worker + gebaute Assets (wrangler dev)
```

## Secrets setzen (einmalig, vor dem ersten echten Datenabruf)

```bash
wrangler secret put AWS_ACCESS_KEY_ID
wrangler secret put AWS_SECRET_ACCESS_KEY
```

Die IAM-Credentials brauchen nur `dynamodb:Scan` auf die Tabelle `ACM_DEMO_DB`.
Region und Tabellenname stehen in `wrangler.toml` (`[vars]`).

## Deployment

```bash
npm run cf:deploy   # build + wrangler deploy
```

## Zugriffsschutz (ZTNA)

Die App hat bewusst kein eigenes Login. Schütze den Worker über **Cloudflare
Access** (Zero Trust) — Konfiguration erfolgt in der Cloudflare-Konsole,
außerhalb dieses Codes.

## Projektstruktur

```
dashboard/
├─ src/
│  ├─ api/          # Typen, Mock-Daten, API-Client (mit Mock-Fallback)
│  ├─ lib/          # Reine, getestete Aggregationsfunktionen
│  ├─ components/   # KPI-Kacheln, Charts, Trigger-Modal, Waveform
│  └─ App.tsx       # Layout, Datenladen, Zustände
├─ worker/
│  ├─ index.ts      # Routing: /api/conversations, /api/trigger-call, Assets
│  └─ dynamo.ts     # DynamoDB-Scan via SigV4 + Entpacken der Attributtypen
└─ wrangler.toml    # Worker- & Asset-Konfiguration
```

## Hinweise

- Der Trigger-Button ist **simuliert** (`POST /api/trigger-call` gibt nur eine
  Bestätigung zurück) — bewusst, laut Anforderung.
- Recharts erzeugt ein größeres JS-Bundle (~180 kB gzip). Für eine Demo ok; bei
  Bedarf lässt sich per Code-Splitting optimieren.
