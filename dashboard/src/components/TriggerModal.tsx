import { useState } from 'react'
import type { FormEvent } from 'react'
import { triggerCall } from '../api/client'
import { Waveform } from './Waveform'

type Status = 'idle' | 'loading' | 'done'

export function TriggerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  if (!open) return null

  async function handleStart(e: FormEvent) {
    e.preventDefault()
    setStatus('loading')
    await triggerCall({ name, phone })
    setStatus('done')
  }

  function handleClose() {
    setStatus('idle')
    setName('')
    setPhone('')
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={handleClose} role="presentation">
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Voice Agent starten">
        <span className="badge">Demo · Simulation</span>
        <h2 className="modal-title">Voice Agent starten</h2>

        {status === 'done' ? (
          <div className="modal-success">
            <Waveform live />
            <p>
              Anruf an <strong>{name || 'den Kontakt'}</strong> wurde gestartet.
              <br />
              <span className="modal-hint">Hinweis: Dies ist eine Simulation — es wurde kein echter Anruf ausgelöst.</span>
            </p>
            <button className="btn btn-primary" onClick={handleClose}>Fertig</button>
          </div>
        ) : (
          <form onSubmit={handleStart} className="modal-form">
            <label className="field">
              <span className="field-label">Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Max Mustermann" autoFocus />
            </label>
            <label className="field">
              <span className="field-label">Telefonnummer</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+49 …" inputMode="tel" />
            </label>
            <p className="modal-hint">Der Agent ruft die angegebene Nummer an. In dieser Demo wird der Anruf nur simuliert.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={handleClose} disabled={status === 'loading'}>
                Abbrechen
              </button>
              <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
                {status === 'loading' ? 'Wird verbunden…' : 'Anruf starten'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
