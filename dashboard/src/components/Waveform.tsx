// Signature-Element: animierter „Live-Signal"-Waveform-Streifen des Voice Agents.
// Rein dekorativ; respektiert prefers-reduced-motion (siehe App.css).
const BARS = [0.35, 0.6, 0.9, 0.5, 0.75, 1, 0.45, 0.7, 0.55, 0.85, 0.4, 0.65]

export function Waveform({ live = true }: { live?: boolean }) {
  return (
    <div className={`waveform ${live ? 'is-live' : ''}`} aria-hidden="true">
      {BARS.map((h, i) => (
        <span
          key={i}
          className="waveform-bar"
          style={{ ['--h' as string]: h, ['--i' as string]: i }}
        />
      ))}
    </div>
  )
}
