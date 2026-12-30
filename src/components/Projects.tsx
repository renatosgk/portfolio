import { projects } from '../data/projects'
import Reveal from './Reveal'

export default function Projects() {
  return (
    <section id="projetos" className="projects">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>Quatro caminhos que já construí</h2>
          <p>Cada um começou com uma pergunta.</p>
        </Reveal>
        {projects.map(({ name, question, answer, stack, links, Demo }) => (
          <article key={name} className="project">
            <Reveal className="project-text">
              <p className="project-name">{name}</p>
              <h3>{question}</h3>
              <p className="project-answer">{answer}</p>
              <p className="stack">{stack.join(', ')}</p>
              <ul className="links">
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.label}: ${name}`}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="project-demo"><Demo /></Reveal>
          </article>
        ))}
      </div>
    </section>
  )
}
