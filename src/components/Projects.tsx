import { useEffect, useRef, useState } from 'react'
import { projects } from '../data/projects'
import AccessDemo from './AccessDemo'
import AlertDemo from './AlertDemo'
import chart from '../assets/btc-sp500.jpg'

const EXTRAS: Record<string, React.ReactNode> = {
  orbitx: <AlertDemo />,
  osfacil: <AccessDemo />,
  bitcoin: <img className="panel" src={chart} width={1400} height={917} loading="lazy" alt="Painel do projeto: gráficos do S&P 500 e do Bitcoin com Ichimoku e EMA 20" />,
}

export default function Projects() {
  const list = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const items = [...list.current!.children]
    const update = () => {
      const line = innerHeight * 0.62
      let next = 0
      items.forEach((item, i) => { if (item.getBoundingClientRect().top < line) next = i })
      setActive(next)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])

  return (
    <section id="projetos" className="projects" data-bg="papel">
      <h2 className="sr-only">Projetos</h2>
      <div className="wrap projects-grid">
        <div className="stage"><div data-figure={projects[active].figure} data-theme="papel" /></div>
        <div ref={list} className="project-list">
          {projects.map(({ id, name, question, answer, stack, links }) => (
            <article key={id} id={id} className="project">
              <p className="project-name">{name}</p>
              <h3>{question}</h3>
              <p className="project-answer">{answer}</p>
              {EXTRAS[id]}
              <p className="stack">{stack.join(', ')}</p>
              <ul className="links">
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.label}: ${name}`}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
