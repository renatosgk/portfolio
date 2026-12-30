import photo from '../assets/renato.jpg'
import { milestones } from '../data/profile'
import { useSeen } from '../hooks'
import Reveal from './Reveal'

export default function About() {
  const [path, seen] = useSeen<HTMLOListElement>(0.3)
  return (
    <section id="sobre" className="about">
      <div className="wrap about-grid">
        <Reveal>
          <img className="portrait" src={photo} alt="Renato Kenji" width={680} height={850} loading="lazy" />
        </Reveal>
        <div>
          <Reveal>
            <h2>Gosto da parte que ninguém vê.</h2>
            <p className="about-text">
              Sou o Renato, de São Paulo. Escrevo sistemas claros, que outra pessoa consegue ler e
              manter. Me interesso em especial por sistemas financeiros e pipelines de dados.
            </p>
          </Reveal>
          <ol ref={path} className={seen ? 'milestones is-seen' : 'milestones'}>
            {milestones.map(({ when, what }) => (
              <li key={when}><strong>{when}</strong><span>{what}</span></li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
