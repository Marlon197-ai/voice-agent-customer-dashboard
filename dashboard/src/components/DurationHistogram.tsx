import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { Conversation } from '../api/types'
import { computeDurationHistogram } from '../lib/aggregate'

const AXIS_STYLE = { fontSize: 12, fontFamily: 'var(--font-mono)', fill: '#6B7280' }

export function DurationHistogram({ conversations }: { conversations: Conversation[] }) {
  const data = computeDurationHistogram(conversations)
  return (
    <section className="card">
      <div className="card-head">
        <span className="eyebrow">Verteilung</span>
        <h3 className="card-title">Anrufdauer</h3>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#E2E4DE" strokeDasharray="0" vertical={false} />
          <XAxis dataKey="bucket" tick={AXIS_STYLE} tickLine={false} axisLine={{ stroke: '#E2E4DE' }} />
          <YAxis allowDecimals={false} tick={AXIS_STYLE} tickLine={false} axisLine={false} width={40} />
          <Tooltip
            cursor={{ fill: 'rgba(15,164,127,0.08)' }}
            contentStyle={{
              background: '#16191F',
              border: 'none',
              borderRadius: 10,
              color: '#F4F5F2',
              fontSize: 13,
            }}
            labelStyle={{ color: '#9AA1AC' }}
            formatter={(v) => [`${v} Anrufe`, '']}
          />
          <Bar dataKey="count" fill="#16191F" radius={[4, 4, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
