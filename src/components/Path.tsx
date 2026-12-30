import { useEffect, useRef, useState } from 'react'
import { calm } from '../calm'
import { signals } from '../candles/engine'
import { milestones } from '../data/profile'

/** O gráfico anda para a esquerda enquanto novos candles aparecem na ponta. */
export default function Path() {
  const section = useRef<HTMLElement>(null)
  const chart = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (calm) return
    const update = () => {
      const box = section.current!.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)))
      const wide = chart.current!.offsetWidth
      // A ponta do gráfico começa em 60% da tela e termina na borda direita.
      const tip = innerWidth * (0.6 + p * 0.4)
      signals.drawn = (innerWidth * 0.6 + p * (wide - innerWidth * 0.6)) / wide
      chart.current!.style.transform = `translateX(${tip - signals.drawn * wide}px)`
      setActive(Math.min(milestones.length - 1, Math.floor(p * milestones.length)))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [])

  return (
    <section ref={section} id="sobre" className="path" data-bg="papel" aria-label="Trajetória">
      <div className="path-pin">
        <ol className="wrap path-steps">
          {milestones.map(({ when, what }, i) => (
            <li key={when} className={i === active ? 'is-on' : ''} data-clear={i === active || undefined}><h3>{when}</h3><p>{what}</p></li>
          ))}
        </ol>
        <div ref={chart} className="path-chart" data-figure="serie" data-theme="papel" />
      </div>
    </section>
  )
}
