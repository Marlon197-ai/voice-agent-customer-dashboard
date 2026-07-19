import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { vi, afterEach } from 'vitest'
import App from './App'

function renderApp() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={qc}>
      <App />
    </QueryClientProvider>,
  )
}

afterEach(() => vi.restoreAllMocks())

test('rendert den Dashboard-Titel', () => {
  renderApp()
  expect(screen.getByText(/Anruf-Analyse/i)).toBeInTheDocument()
})

test('rendert KPIs und beide Diagramme mit Fallback-Daten', async () => {
  // Kein Worker → fetch schlägt fehl → Client nutzt die 14 Mock-Konversationen.
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('no worker') }))
  renderApp()

  await waitFor(() => expect(screen.getByText('14')).toBeInTheDocument())
  // Donut (eindeutiges Zentrums-Label) und Histogramm (eindeutiger Titel) sind gerendert.
  expect(screen.getByText('erfolgreich')).toBeInTheDocument()
  expect(screen.getByText('Anrufdauer')).toBeInTheDocument()
})
