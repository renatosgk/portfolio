import { useEffect, useRef, useState } from 'react'
import { calm } from '../../scene/calm'
import { useSeen } from '../../hooks'

const LIMIT = 35
const POINTS = 60
const STEPS = [
  { name: 'Backend', detail: 'percebe o risco' },
  { name: 'RabbitMQ', detail: 'guarda na fila' },
  { name: 'Notificação', detail: 'pega o alerta' },
  { name: 'E-mail', detail: 'avisa a equipe' },
]
const W = 560
const H = 190
const toY = (temp: number) => H - 14 - ((temp - 20) / 24) * (H - 28)
/** Temperatura ao longo da simulação: estável, sobe e volta depois do aviso. */
const tempAt = (t: number) => {
  const wave = Math.sin(t * 40) * 0.35 + Math.sin(t * 17) * 0.45
  const rise = 1 / (1 + Math.exp(-(t - 0.42) * 22))
  const cool = 1 / (1 + Math.exp(-(t - 0.86) * 30))
  return 24.5 + wave + 15 * rise - 13 * cool
}

export default function OrbitDemo() {
  const [box, seen] = useSeen<HTMLDivElement>(0.5)
  const [t, setT] = useState(calm ? 0.8 : 0)
  const [run, setRun] = useState(0)
  const frame = useRef(0)

  useEffect(() => {
    if (calm || !seen) return
    let start = 0
    const tick = (now: number) => {
      start ||= now
      const next = Math.min(1, (now - start) / 7000)
      setT(next)
      if (next < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [seen, run])

  const count = Math.max(2, Math.round(t * POINTS))
  const line = Array.from({ length: count }, (_, i) => {
    const at = (i / (count - 1)) * t
    return `${i ? 'L' : 'M'}${(at * W).toFixed(1)} ${toY(tempAt(at)).toFixed(1)}`
  }).join('')
  const temp = tempAt(t)
  // O limite é cruzado por volta de 0,46; dali o alerta anda uma etapa por vez.
  const stage = t < 0.47 ? -1 : Math.min(3, Math.floor((t - 0.47) / 0.085))
  const hot = temp > LIMIT

  return (
    <div ref={box} className="demo demo-orbit">
      <div className="demo-head">
        <p>Temperatura do servidor</p>
        <p className={hot ? 'temp is-hot' : 'temp'}>{temp.toFixed(1).replace('.', ',')} °C</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gráfico: a temperatura sobe, passa do limite de 35 graus e volta depois do alerta">
        <line x1="0" x2={W} y1={toY(LIMIT)} y2={toY(LIMIT)} className="limit" />
        <text x="0" y={toY(LIMIT) - 9}>limite de 35 °C</text>
        <path d={line} className="curve" />
        <circle cx={t * W} cy={toY(temp)} r="5.5" className={hot ? 'dot is-hot' : 'dot'} />
      </svg>
      <ol className="hops">
        {STEPS.map(({ name, detail }, i) => (
          <li key={name} className={i <= stage ? 'is-on' : ''}>
            <strong>{name}</strong>
            <span>{detail}</span>
          </li>
        ))}
      </ol>
      <button type="button" className="demo-button" onClick={() => { setT(0); setRun((n) => n + 1) }}>
        Simular superaquecimento
      </button>
    </div>
  )
}
