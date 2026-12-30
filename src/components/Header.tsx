import { useEffect, useState } from 'react'
import { profile } from '../data/profile'

export default function Header() {
  const [theme, setTheme] = useState('papel')

  useEffect(() => {
    const update = () => {
      const under = [...document.querySelectorAll<HTMLElement>('[data-bg]')].find((el) => el.getBoundingClientRect().bottom > 36)
      if (under) setTheme(under.dataset.bg!)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])

  return (
    <header className={`header on-${theme}`}>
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
