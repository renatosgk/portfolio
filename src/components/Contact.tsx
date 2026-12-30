import { useEffect, useState } from 'react'
import { profile } from '../data/profile'

const mail = `mailto:${profile.email}?subject=${encodeURIComponent('Vi seu portfólio')}`

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (status !== 'copied') return
    const timer = setTimeout(() => setStatus('idle'), 2500)
    return () => clearTimeout(timer)
  }, [status])

  const copy = () =>
    navigator.clipboard.writeText(profile.email).then(() => setStatus('copied'), () => setStatus('failed'))

  return (
    <footer id="contato" className="contact" data-bg="azul">
      <div className="wrap contact-grid">
        <div className="contact-copy">
        <h2>Vamos conversar de perto?</h2>
        <p>Procuro uma vaga de backend ou de dados. Me conte o que o seu time está construindo.</p>
        <div className="actions">
          <a className="button" href={mail}>Escrever para o Renato</a>
          <button type="button" className="button button-quiet" onClick={copy}>
            <span aria-live="polite">{status === 'copied' ? 'E-mail copiado' : status === 'failed' ? profile.email : 'Copiar e-mail'}</span>
          </button>
        </div>
        <ul className="links">
          <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
          <li><a href={profile.resume} target="_blank" rel="noopener noreferrer">Currículo em PDF</a></li>
        </ul>
        </div>
        <div className="contact-hello" data-figure="oi" data-theme="azul" />
      </div>
    </footer>
  )
}
