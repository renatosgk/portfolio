import { useEffect, useRef } from 'react'
import { CHAPTERS, fadeAt, isDark, onJourney } from '../scene/journey'
import { smooth, span } from '../scene/math'

export default function Story() {
  const copy = useRef<HTMLDivElement>(null)
  const chapters = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const show = (el: HTMLElement | null, opacity: number, y: number) => {
      if (!el) return
      el.style.opacity = opacity.toFixed(3)
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`
      // Apagado, não pode continuar clicável.
      el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible'
    }
    return onJourney(({ progress, finale }) => {
      const gone = smooth(span(progress, 0.015, 0.1))
      show(copy.current, 1 - gone, -gone * 60)
      CHAPTERS.forEach(({ from, to }, i) => {
        const seen = fadeAt(progress, from, to)
        show(chapters.current[i], seen, (progress < (from + to) / 2 ? 1 : -1) * (1 - seen) * 28)
      })
      document.documentElement.classList.toggle('is-dark', isDark(progress) && finale === 0)
    })
  }, [])

  return (
    <section id="topo" className="story">
      <div className="story-pin">
        <div className="hero-copy wrap" ref={copy}>
          <p className="hero-name">Renato Kenji Sugaki, engenheiro de software</p>
          <h1>
            <span>Você vê a tela.</span> <span>Eu construo o</span> <span>caminho por</span> <span>trás dela.</span>
          </h1>
          <p className="hero-sub">Backend com Java e C#. Dados com Python e SQL.</p>
          <div className="actions">
            <a className="button" href="#projetos">Ver projetos</a>
            <a className="button button-quiet" href="#contato">Falar comigo</a>
          </div>
          <p className="cue" aria-hidden="true">Role e siga a luz</p>
        </div>
        <div className="shade" aria-hidden="true" />
        <ol className="chapters wrap">
          {CHAPTERS.map(({ title, text }, i) => (
            <li key={title} ref={(el) => void (chapters.current[i] = el)}>
              <h2>{title}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
