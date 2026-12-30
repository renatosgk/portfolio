import { useEffect, useState } from 'react'
import { calm } from '../calm'
import { signals } from '../candles/engine'

const STEPS = ['Backend percebe', 'RabbitMQ guarda na fila', 'Notificação pega o alerta', 'E-mail avisa a equipe']
const TICK = 700

/** Esquenta a fileira do meio dos servidores e acompanha o alerta até o e-mail. */
export default function AlertDemo() {
  const [step, setStep] = useState(-1)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    let frame = 0
    const start = performance.now()
    const run = (now: number) => {
      const t = (now - start) / TICK
      // Sobe, segura até o aviso sair e esfria.
      signals.heat = calm ? 1 : Math.min(1, t / 1.4) * (1 - Math.min(1, Math.max(0, (t - 6.2) / 1.4)))
      setStep(Math.min(STEPS.length - 1, Math.floor(t - 1.6)))
      if (t < 7.8) frame = requestAnimationFrame(run)
      else {
        signals.heat = 0
        setRunning(false)
      }
    }
    frame = requestAnimationFrame(run)
    return () => cancelAnimationFrame(frame)
  }, [running])

  return (
    <div className="alert">
      <button type="button" className="button" disabled={running} onClick={() => { setStep(-1); setRunning(true) }}>
        {running ? 'Esquentando…' : step >= 0 ? 'Esquentar de novo' : 'Esquentar um servidor'}
      </button>
      <ol>{STEPS.map((name, i) => <li key={name} className={i <= step ? 'is-on' : ''}>{name}</li>)}</ol>
    </div>
  )
}
