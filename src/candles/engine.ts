import { build, type Figure, type FigureName } from './figures'

type Rgb = [number, number, number]
/** Cores por fundo: do candle mais apagado ao mais claro, e o quente. */
const PALETTES: Record<string, { low: Rgb; high: Rgb; hot: Rgb }> = {
  azul: { low: [74, 94, 234], high: [255, 255, 255], hot: [255, 158, 128] },
  papel: { low: [196, 202, 236], high: [35, 55, 214], hot: [240, 88, 48] },
}
const LEVELS = 8
const HOT = LEVELS
const MORPH = 1500

/** Controles que as seções mexem. */
export const signals = { heat: 0, drawn: 1, chart: 1 }

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const shade = (a: Rgb, b: Rgb, t: number): Rgb => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
const css = (c: Rgb) => `rgb(${c.map(Math.round).join()})`

interface Slot { element: HTMLElement; name: FigureName; theme: string }

export function createEngine(canvas: HTMLCanvasElement, calm: boolean) {
  const ctx = canvas.getContext('2d')!
  const mobile = matchMedia('(max-width: 760px)').matches
  const rows = mobile ? 70 : 96
  const count = Math.max(...(['servidores', 'pulso', 'carro', 'grafico', 'oi'] as const).map((name) => build(name, rows, 1).spots.length))
  // Cada candle: x, y, largura, altura, pavio.
  const now = new Float32Array(count * 5)
  const from = new Float32Array(count * 5)
  const levels = new Uint8Array(count)
  const fromLevels = new Uint8Array(count)
  const phase = Float32Array.from({ length: count }, () => Math.random())
  const figures = new Map<string, Figure>()
  const pointer = { x: -999, y: -999 }
  let [width, height, ratio] = [0, 0, 1]
  let slot: Slot | null = null
  let figure: Figure | null = null
  let fromPalette = PALETTES.papel
  let start = -1e9
  let parade = false
  let lastScroll = scrollY

  const resize = () => {
    ;[width, height] = [canvas.clientWidth, canvas.clientHeight]
    ratio = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    figures.clear()
    figure = null
  }

  const load = (name: FigureName, aspect: number) => {
    const key = name === 'serie' || name === 'bolsa' ? `${name}${aspect.toFixed(1)}` : name
    let made = figures.get(key)
    if (!made) {
      made = build(name, rows, aspect)
      // Da esquerda para a direita: na troca, a figura nova varre a antiga.
      made.spots.sort((a, b) => a.x - b.x || a.y - b.y)
      figures.set(key, made)
    }
    return made
  }

  /** A figura ativa é a da seção que ocupa o meio da tela. */
  const pick = (): Slot | null => {
    for (const element of document.querySelectorAll<HTMLElement>('[data-figure]')) {
      const box = element.closest<HTMLElement>('section, footer')!.getBoundingClientRect()
      if (box.top <= height * 0.55 && box.bottom > height * 0.55) return { element, name: element.dataset.figure as FigureName, theme: element.dataset.theme! }
    }
    return null
  }

  const render = (time: number) => {
    const next = pick() ?? slot
    if (!next) return
    const box = next.element.getBoundingClientRect()
    const scrolled = scrollY - lastScroll
    lastScroll = scrollY
    if (!slot || next.name !== slot.name || next.element !== slot.element) {
      from.set(now)
      fromLevels.set(levels)
      if (slot) fromPalette = PALETTES[slot.theme]
      // De um gráfico para outro, os candles andam em fila. Nos desenhos, chegam soltos.
      parade = !!slot && [slot.name, next.name].every((name) => name === 'bolsa' || name === 'serie')
      // Na chegada não há figura anterior: a primeira já entra no lugar.
      start = calm || !slot ? -1e9 : time
      figure = null
    }
    slot = next
    figure ??= load(slot.name, box.width / Math.max(1, box.height))

    const morph = clamp((time - start) / MORPH)
    if (morph < 1) for (let i = 1; i < from.length; i += 5) from[i] -= scrolled
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    // Figura inteira fora da tela: nada a desenhar.
    if (morph === 1 && (box.bottom < -40 || box.top > height + 40)) return

    const scale = Math.min(box.height, box.width / figure.aspect)
    const beat = slot.name === 'pulso' && !calm ? 1 + 0.035 * Math.max(0, Math.sin(time / 1000 * 7)) ** 6 : 1
    const size = scale * beat
    const cx = box.left + box.width / 2
    const cy = box.top + box.height / 2

    const palette = PALETTES[slot.theme]
    const color = ease(morph)
    const colors = Array.from({ length: LEVELS + 1 }, (_, level) => {
      const tone = level / (LEVELS - 1)
      const pickColor = (p: typeof palette) => (level === HOT ? p.hot : shade(p.low, p.high, tone))
      return css(shade(pickColor(fromPalette), pickColor(palette), color))
    })

    const { spots } = figure
    const total = spots.length
    const heat = slot.name === 'servidores' ? signals.heat : 1
    const reach = 80
    const drawn = slot.name === 'serie' ? signals.drawn : slot.name === 'bolsa' ? signals.chart : 1
    // Na passagem, os candles encolhem perto dos textos, para não passar por cima deles.
    const margin = 48 * (1 - color) + 1
    const texts = morph < 1 ? [...document.querySelectorAll('[data-clear]')].map((element) => element.getBoundingClientRect()) : []
    let current = -1
    let previous = -1
    for (let i = 0; i < count; i++) {
      const k = i * 5
      const index = Math.floor((i * total) / count)
      const spot = spots[index]
      const ghost = index === previous
      previous = index
      const x = cx + spot.x * size
            const wick = spot.wick
      const shown = drawn === 1 ? 1 : clamp((drawn - (spot.x / figure.aspect + 0.5)) * 40)
      // As barras de volume crescem a partir do chão.
      const y = cy + (spot.y + (spot.base ? (spot.h * (1 - shown)) / 2 : 0)) * size
      let h = ghost ? 0 : spot.h * size * shown
      const w = ghost ? 0 : spot.w * size
      if (!calm && h && spot.wick === 0 && !spot.base) h *= 1 + 0.14 * Math.sin(time / 700 + phase[i] * 6.3)
      let warm = spot.hot && heat > phase[i] * 0.9
      levels[i] = warm ? HOT : Math.round(spot.tone * (LEVELS - 1))
      if (morph < 1) {
        const step = parade ? clamp(morph * 1.45 - (i / count) * 0.45) : clamp(morph * 1.6 - (i / count) * 0.35 - phase[i] * 0.25)
        const t = ease(step)
        // Em fila, cada um guarda a cor antiga até metade do caminho.
        if (parade && step < 0.5) levels[i] = fromLevels[i]
        // Quem não tem lugar na figura nova some logo na saída.
        const grow = parade && h === 0 ? clamp(step * 3.5) : t
        // Em fila, o candle desce primeiro e depois desliza para o lado.
        now[k] = mix(from[k], x, parade ? ease(clamp(step * 1.5 - 0.5)) : t)
        now[k + 1] = mix(from[k + 1], y, parade ? ease(clamp(step * 1.5)) : t)
        now[k + 2] = mix(from[k + 2], w, grow)
        now[k + 3] = mix(from[k + 3], h, grow)
        now[k + 4] = mix(from[k + 4], ghost ? 0 : wick * size * shown, grow)
      } else {
        now[k] = x
        now[k + 1] = y
        now[k + 2] = w
        now[k + 3] = h
        now[k + 4] = ghost ? 0 : wick * size * shown
      }
      let [px, py, pw, ph] = [now[k], now[k + 1], now[k + 2], now[k + 3]]
      let room = 1
      for (const text of texts) {
        const away = Math.hypot(Math.max(text.left - px, 0, px - text.right), Math.max(text.top - py, 0, py - text.bottom)) - ph / 2
        room = Math.min(room, clamp(away / margin))
      }
      ph *= room
      if (ph < 0.35 || px < -pw || px > width + pw || py < -ph || py > height + ph) continue
      const [dx, dy] = [px - pointer.x, py - pointer.y]
      if (!spot.base && dx * dx + dy * dy < reach * reach) {
        const force = 1 - Math.hypot(dx, dy) / reach
        ph *= 1 + force * 1.5
        py -= force * 9
        if (spot.wick === 0 && force > phase[i]) warm = true
      }
      const level = warm && !(parade && morph < 1) ? HOT : levels[i]
      if (level !== current) {
        ctx.fillStyle = colors[level]
        current = level
      }
      ctx.fillRect(px - pw / 2, py - ph / 2, pw, ph)
      const line = now[k + 4] * room
      if (line > ph || (line && !pw)) ctx.fillRect(px - 0.75, py - line / 2, 1.5, line)
    }

    // A média móvel passa por cima dos candles e acompanha o desenho.
    if (figure.line && morph === 1) {
      ctx.beginPath()
      for (const point of figure.line) {
        if (point.x / figure.aspect + 0.5 > drawn) break
        ctx.lineTo(cx + point.x * size, cy + point.y * size)
      }
      ctx.lineWidth = 2
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#141937'
      ctx.stroke()
    }
  }

  return { resize, render, pointer }
}
