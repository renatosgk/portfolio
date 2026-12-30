const BEAT = 'h46l8-10 8 10h14l7 12 12-74 13 96 9-34h18l10-14 12 14h43'

/** O traço entra pela esquerda como num monitor de verdade. */
export default function PulseDemo() {
  return (
    <div className="demo demo-pulse" aria-hidden="true">
      <svg viewBox="0 0 600 150" preserveAspectRatio="xMidYMid slice">
        <path className="pulse-ghost" d={`M0 86${BEAT.repeat(3)}`} />
        <path className="pulse" pathLength="1" d={`M0 86${BEAT.repeat(3)}`} />
      </svg>
      <ul>
        <li>Batimento</li>
        <li>Temperatura</li>
        <li>Humor do dia</li>
      </ul>
      <p>Relatório de bem-estar</p>
    </div>
  )
}
