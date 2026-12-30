import { useEffect, useState } from 'react'
import photo from '../assets/renato.webp'
import { calm } from '../calm'
import { signals } from '../candles/engine'
import { LINE, SCRIPT, WANTED, progress } from '../script'
import Code from './Code'

const END = SCRIPT.length

/** Quando cada letra aparece, em ms. A quebra de linha respira, para dar tempo de ver o que surgiu. */
const TIMES = [...SCRIPT].reduce<number[]>((times, _, i) => [...times, (times[i - 1] ?? 250) + (SCRIPT[i - 1] === '\n' ? 140 : 10.5)], [])

/** O código é escrito uma vez. Quem rola, clica ou usa o teclado vê tudo pronto na hora. */
function useTyping() {
  const [typed, setTyped] = useState(() => (calm || scrollY > 0 || location.hash ? END : 0))

  useEffect(() => {
    let count = typed
    let frame = 0
    let start = 0
    const write = (next: number) => {
      count = next
      setTyped(next)
      signals.chart = progress.chart(next)
    }
    const type = (now: number) => {
      start ||= now
      let next = count
      while (next < END && TIMES[next] <= now - start) next++
      if (next !== count) write(next)
      if (count < END) frame = requestAnimationFrame(type)
    }
    const finish = () => {
      cancelAnimationFrame(frame)
      if (count < END) write(END)
    }
    write(count)
    if (count < END) frame = requestAnimationFrame(type)
    const events = ['scroll', 'pointerdown', 'keydown']
    for (const name of events) addEventListener(name, finish, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      for (const name of events) removeEventListener(name, finish)
    }
  }, [])

  return typed
}

export default function Hero() {
  const typed = useTyping()
  const letters = Math.round(progress.line(typed) * LINE.length)
  const ready = (part: 'photo' | 'stack' | 'contact' | 'wanted') => (progress[part](typed) === 1 ? 'reveal is-on' : 'reveal')

  return (
    <section id="topo" className="hero" data-bg="papel">
      <div className="hero-chart" data-figure="bolsa" data-theme="papel" />
      <img className={`hero-photo ${ready('photo')}`} src={photo} width="870" height="1140" alt="Renato Kenji" fetchPriority="high" />
      <div className="hero-wall"><p className={`wrap ${ready('wanted')}`}>{WANTED}</p></div>
      <Code typed={typed} />
      <div className="wrap hero-copy">
        <p className="hero-line" data-clear>
          <span className="sr-only">{LINE}</span>
          <span aria-hidden="true">{LINE.slice(0, letters)}<span className="untyped">{LINE.slice(letters)}</span></span>
        </p>
        <h1 className={ready('stack')} data-clear>Renato Kenji Sugaki, engenheiro de software. Backend com Java e C#, dados com Python e SQL.</h1>
        <div className={`actions ${ready('contact')}`} data-clear>
          <a className="button" href="#projetos">Ver projetos</a>
          <a className="button button-quiet" href="#contato">Falar comigo</a>
        </div>
      </div>
    </section>
  )
}
