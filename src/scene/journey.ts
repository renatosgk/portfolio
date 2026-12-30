import { clamp01, smooth, span } from './math'

/** Trecho da rolagem em que cada etapa do pedido fica na tela. */
export const CHAPTERS = [
  { from: 0.17, to: 0.31, title: 'Um toque na tela vira um pedido.', text: 'Ele sai do botão e entra por um caminho que ninguém vê.' },
  { from: 0.33, to: 0.47, title: 'Primeiro, o portão.', text: 'Só passa quem tem permissão.' },
  { from: 0.49, to: 0.62, title: 'Depois, a fila.', text: 'Cada pedido espera a sua vez, sem travar os outros.' },
  { from: 0.64, to: 0.76, title: 'Aí, os dados.', text: 'O sistema acha a informação certa e começa a volta.' },
  { from: 0.86, to: 1.01, title: 'E a resposta chega.', text: 'Rápida, segura, sem mostrar o caminho. É isso que eu construo.' },
] as const

export const fadeAt = (p: number, from: number, to: number) =>
  smooth(span(p, from, from + 0.03)) * (1 - smooth(span(p, to - 0.03, to)))

export const isDark = (p: number) => p > 0.15 && p < 0.755

type Listener = (state: { progress: number; finale: number }) => void
const listeners = new Set<Listener>()

export const onJourney = (listener: Listener) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const publish: Listener = (state) => listeners.forEach((listener) => listener(state))

/** Onde a rolagem está agora: na história do topo e na chegada do contato. */
export const readScroll = () => {
  const story = document.getElementById('topo')
  const contact = document.getElementById('contato')
  const view = innerHeight
  const storyBox = story?.getBoundingClientRect()
  const contactBox = contact?.getBoundingClientRect()
  return {
    progress: storyBox ? clamp01(-storyBox.top / Math.max(1, storyBox.height - view)) : 0,
    finale: contactBox ? clamp01((view - contactBox.top) / contactBox.height) : 0,
    /** Entre as duas, seções opacas cobrem a cena e não há o que desenhar. */
    covered: Boolean(storyBox && contactBox && storyBox.bottom < 0 && contactBox.top > view),
  }
}
