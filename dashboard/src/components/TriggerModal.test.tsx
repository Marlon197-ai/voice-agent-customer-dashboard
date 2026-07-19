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
