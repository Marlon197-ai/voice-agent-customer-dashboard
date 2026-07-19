import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchConversations } from './api/client'
import { KpiTiles } from './components/KpiTiles'
import { SuccessDonut } from './components/SuccessDonut'
import { DurationHistogram } from './components/DurationHistogram'
import { RecentCalls } from './components/RecentCalls'
import { TriggerModal } from './components/TriggerModal'
import { Waveform } from './components/Waveform'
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
        <div className="brand">
          <div className="brand-mark">
            <Waveform live />
          </div>
          <div>
            <span className="eyebrow">Voice Agent · Live</span>
            <h1 className="title">Anruf-Analyse</h1>
          </div>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => setModalOpen(true)}>
          <span className="dot" /> Voice Agent starten
        </button>
      </header>

      <main className="content">
        {isLoading && <div className="state">Anrufdaten werden geladen…</div>}

        {isError && (
          <div className="state state-error">
            <p>Anrufdaten konnten nicht geladen werden.</p>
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
            <RecentCalls conversations={data} />
          </>
        )}
      </main>

      <TriggerModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
