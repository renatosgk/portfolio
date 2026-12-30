import { useEffect, useState } from 'react'
import { profile } from '../data/profile'

export default function Header() {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const story = document.getElementById('topo')!
    const contact = document.getElementById('contato')!
    // Sólido só sobre as seções claras do meio; sobre a cena, transparente.
    const update = () => setSolid(story.getBoundingClientRect().bottom < 40 && contact.getBoundingClientRect().top > 40)
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])

  return (
    <header className={solid ? 'header is-solid' : 'header'}>
      <div className="wrap header-row">
        <a className="brand" href="#topo">Renato Kenji</a>
        <nav aria-label="Principal">
          <a href="#projetos">Projetos</a>
          <a href="#sobre">Sobre</a>
          <a href={profile.resume} target="_blank" rel="noopener noreferrer">Currículo</a>
        </nav>
        <a className="button button-small" href="#contato">Falar comigo</a>
      </div>
    </header>
  )
}
