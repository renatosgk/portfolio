import { useState } from 'react'
import { projects } from '../data/projects'

const TOOLS = [...new Set(projects.flatMap((project) => project.stack))]

export default function About() {
  const [tool, setTool] = useState('Java')
  const used = projects.filter((project) => project.stack.includes(tool))

  return (
    <section id="ferramentas" className="about" data-bg="papel">
      <div className="wrap">
        <h2>Escolha uma ferramenta e veja onde usei.</h2>
        <div className="tools">
          {TOOLS.map((name) => (
            <button key={name} type="button" aria-pressed={name === tool} onClick={() => setTool(name)}>{name}</button>
          ))}
        </div>
        <p className="tools-answer" aria-live="polite">
          {tool}:{' '}
          {used.map((project, i) => (
            <span key={project.id}>{i > 0 && (i === used.length - 1 ? ' e ' : ', ')}<a href={`#${project.id}`}>{project.name}</a></span>
          ))}
        </p>
      </div>
    </section>
  )
}
