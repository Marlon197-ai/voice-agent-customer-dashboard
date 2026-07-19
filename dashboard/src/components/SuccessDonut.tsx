import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import type { Conversation } from '../api/types'
import { computeSuccessBreakdown, computeKpis } from '../lib/aggregate'

const COLORS: Record<string, string> = {
  success: '#0FA47F',
  failure: '#E8623D',
  unknown: '#9AA1AC',
}

const LABELS: Record<string, string> = {
  success: 'Erfolgreich',
  failure: 'Fehlgeschlagen',
  unknown: 'Unbekannt',
}

export function SuccessDonut({ conversations }: { conversations: Conversation[] }) {
  const data = computeSuccessBreakdown(conversations).map((d) => ({
    name: LABELS[d.label] ?? d.label,
    key: d.label,
    value: d.value,
  }))
  const rate = Math.round(computeKpis(conversations).successRate * 100)

  return (
    <section className="card">
      <div className="card-head">
        <span className="eyebrow">Ergebnis</span>
        <h3 className="card-title">Erfolgsquote</h3>
      </div>
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={72}
              outerRadius={98}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((d) => (
                <Cell key={d.key} fill={COLORS[d.key] ?? '#9AA1AC'} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: '#16191F',
                border: 'none',
                borderRadius: 10,
                color: '#F4F5F2',
                fontSize: 13,
              }}
            />
            <Legend
              iconType="circle"
              formatter={(v) => <span className="legend-label">{v}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <div className="donut-center-value">{rate}%</div>
          <div className="donut-center-label">erfolgreich</div>
        </div>
      </div>
    </section>
  )
}
