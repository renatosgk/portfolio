import { SP500 } from '../data/sp500'

/** Um candle em repouso. Posições relativas ao centro da figura, em alturas da figura. */
export interface Spot { x: number; y: number; w: number; h: number; wick: number; tone: number; hot: boolean; base?: boolean }
export interface Figure { aspect: number; spots: Spot[]; line?: { x: number; y: number }[] }
export type FigureName = 'bolsa' | 'serie' | 'servidores' | 'pulso' | 'carro' | 'grafico' | 'oi'

/** Largura de uma coluna em relação à altura de uma linha. */
const CELL = 0.56

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

/** Lê um desenho em grade: o brilho de cada ponto vira a altura de um candle. */
function sample(source: CanvasImageSource, aspect: number, rows: number): Figure {
  const cols = Math.round((rows * aspect) / CELL)
  const canvas = document.createElement('canvas')
  ;[canvas.width, canvas.height] = [cols, rows]
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, cols, rows)
  const { data } = ctx.getImageData(0, 0, cols, rows)
  const ch = 1 / rows
  const spots: Spot[] = []
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const [r, g, b, a] = data.subarray((y * cols + x) * 4)
      const light = (0.3 * r + 0.59 * g + 0.11 * b) / 255
      const hot = r - b > 60
      const tone = hot ? 1 : light
      if (a < 110 || tone < 0.05) continue
      spots.push({
        x: ((x + 0.5) / cols - 0.5) * aspect,
        y: (y + 0.5) / rows - 0.5,
        w: ch * CELL * 0.74,
        h: ch * (0.1 + 0.84 * tone),
        wick: 0,
        tone,
        hot,
      })
    }
  }
  return { aspect, spots }
}

/** Desenha com o canvas comum e devolve em candles. Branco = alto, cinza = baixo, laranja = quente. */
function sketch(aspect: number, rows: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  ;[canvas.width, canvas.height] = [Math.round(400 * aspect), 400]
  const ctx = canvas.getContext('2d')!
  ctx.scale(4, 4)
  ctx.lineJoin = ctx.lineCap = 'round'
  draw(ctx)
  return sample(canvas, aspect, rows)
}

const WHITE = '#fff'
const MID = '#8a8a8a'
const LOW = '#454545'
const HOT = '#ff6a3c'

/** Três armários de servidores. A fileira quente é a que dispara o alerta do OrbitX. */
const servers = (rows: number) => sketch(1.05, rows, (ctx) => {
  for (let rack = 0; rack < 3; rack++) {
    const x = 5 + rack * 33
    ctx.strokeStyle = WHITE
    ctx.lineWidth = 2.2
    ctx.strokeRect(x, 6, 28, 88)
    for (let unit = 0; unit < 9; unit++) {
      const y = 11 + unit * 9
      const hot = rack === 1 && unit > 2 && unit < 6
      ctx.fillStyle = hot ? HOT : unit % 4 === rack ? MID : LOW
      ctx.fillRect(x + 4, y, 20, 6)
      if (hot) continue
      ctx.fillStyle = WHITE
      ctx.fillRect(x + 5.5, y + 1.6, 2.6, 2.8)
      ctx.fillRect(x + 9.5, y + 1.6, 2.6, 2.8)
    }
  }
})

/** Coração com o traço do batimento passando por dentro. */
const pulse = (rows: number) => sketch(1.15, rows, (ctx) => {
  ctx.fillStyle = MID
  ctx.beginPath()
  ctx.moveTo(57, 95)
  ctx.bezierCurveTo(16, 66, 3, 44, 9, 25)
  ctx.bezierCurveTo(16, 3, 46, 2, 57, 24)
  ctx.bezierCurveTo(68, 2, 98, 3, 105, 25)
  ctx.bezierCurveTo(111, 44, 98, 66, 57, 95)
  ctx.fill()
  const beat = () => {
    ctx.beginPath()
    ctx.moveTo(0, 48)
    for (const [x, y] of [[30, 48], [36, 41], [42, 48], [47, 54], [55, 16], [64, 76], [70, 48], [78, 48], [83, 42], [88, 48], [115, 48]]) ctx.lineTo(x, y)
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = 9
  beat()
  ctx.globalCompositeOperation = 'source-over'
  ctx.strokeStyle = HOT
  ctx.lineWidth = 3.4
  beat()
})

/** Carro no elevador da oficina. */
const car = (rows: number) => sketch(1.45, rows, (ctx) => {
  ctx.fillStyle = WHITE
  ctx.beginPath()
  ctx.moveTo(6, 58)
  ctx.bezierCurveTo(5, 46, 10, 41, 32, 38)
  ctx.bezierCurveTo(44, 24, 50, 18, 66, 18)
  ctx.bezierCurveTo(88, 17, 97, 22, 110, 37)
  ctx.bezierCurveTo(130, 39, 139, 43, 139, 58)
  ctx.quadraticCurveTo(139, 64, 133, 64)
  ctx.lineTo(12, 64)
  ctx.quadraticCurveTo(6, 64, 6, 58)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  for (const x of [35, 109]) {
    ctx.beginPath()
    ctx.arc(x, 63, 14, 0, 7)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.moveTo(42, 37); ctx.quadraticCurveTo(52, 24, 65, 23.5); ctx.lineTo(70, 23.5); ctx.lineTo(70, 37); ctx.fill()
  ctx.beginPath()
  ctx.moveTo(75, 37); ctx.lineTo(75, 23.5); ctx.quadraticCurveTo(91, 24, 101, 37); ctx.fill()
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(72.5, 38); ctx.lineTo(72.5, 60)
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
  for (const x of [35, 109]) {
    ctx.strokeStyle = MID
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(x, 63, 8.6, 0, 7)
    ctx.stroke()
  }
  ctx.fillStyle = HOT
  ctx.fillRect(14, 79, 117, 4)
  ctx.fillRect(68, 83, 9, 17)
  ctx.fillRect(131, 46, 8, 6)
})

/** Uma série de candles de verdade: abertura, fechamento, máxima e mínima. */
function candles(count: number, seed: number, width: number, top: number, height: number, drift: (t: number) => number, swing = 0.17): Spot[] {
  const random = seeded(seed)
  const days: { open: number; close: number; high: number; low: number }[] = []
  let price = drift(0)
  for (let i = 0; i < count; i++) {
    const open = price
    const close = open + (drift((i + 1) / count) - open) * 0.45 + (random() - 0.5) * swing
    days.push({ open, close, high: Math.max(open, close) + random() * 0.07, low: Math.min(open, close) - random() * 0.07 })
    price = close
  }
  const max = Math.max(...days.map((d) => d.high))
  const min = Math.min(...days.map((d) => d.low))
  const at = (value: number) => top + ((max - value) / (max - min)) * height
  return days.map(({ open, close, high, low }, i) => ({
    x: ((i + 0.5) / count - 0.5) * width,
    y: (at(open) + at(close)) / 2,
    w: (width / count) * 0.62,
    h: Math.max(0.006, Math.abs(at(open) - at(close))),
    wick: at(low) - at(high),
    tone: 1,
    hot: close < open,
  }))
}

const chart = (rows: number): Figure => {
  const count = rows > 80 ? 46 : 32
  return {
    aspect: 1.25,
    spots: [
      ...candles(count, 41, 1.25, -0.48, 0.42, (t) => 0.2 + t * 0.7 + Math.sin(t * 9) * 0.12),
      ...candles(count, 97, 1.25, 0.06, 0.42, (t) => 0.3 + Math.sin(t * 7.5) * 0.42 + t * 0.4),
    ],
  }
}

const series = (aspect: number): Figure => ({
  aspect,
  spots: candles(Math.round(Math.min(90, aspect * 6.5)), 12, aspect, -0.5, 1, (t) => 0.2 + Math.sin(t * 13) * 0.2 + t * 1.1, 0.34),
})

/** A despedida, escrita em candles. */
const hello = (rows: number) => sketch(1.5, rows, (ctx) => {
  ctx.fillStyle = WHITE
  ctx.font = '850 104px "Mona Sans Variable", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('oi', 66, 88)
  ctx.fillStyle = HOT
  ctx.fillRect(122, 72, 17, 16)
})

/** As letras feitas de candles precisam da fonte pronta. */
export const loadFont = () => document.fonts.load('850 104px "Mona Sans Variable"')

/** O gráfico que o código desenha: um ano do S&P 500, com a média móvel de 20 dias e o volume. */
function market(aspect: number): Figure {
  // Colunas estreitas em relação à altura: com poucas, o gráfico parece esticado.
  const count = Math.round(Math.min(90, Math.max(34, aspect * 25)))
  const max = Math.max(...SP500.map((day) => day[1]))
  const min = Math.min(...SP500.map((day) => day[2]))
  const at = (price: number) => -0.5 + ((max - price) / (max - min)) * 0.86
  let mean = SP500[0][3]
  const means = SP500.map((day) => (mean += (day[3] - mean) * (2 / 21)))

  // Cada candle junta alguns dias seguidos.
  const groups = Array.from({ length: count }, (_, i) => {
    const end = Math.floor(((i + 1) * SP500.length) / count)
    const days = SP500.slice(Math.floor((i * SP500.length) / count), end)
    return {
      x: ((i + 0.5) / count - 0.5) * aspect,
      open: at(days[0][0]),
      close: at(days[days.length - 1][3]),
      high: at(Math.max(...days.map((day) => day[1]))),
      low: at(Math.min(...days.map((day) => day[2]))),
      volume: days.reduce((sum, day) => sum + day[4], 0) / days.length,
      mean: at(means[end - 1]),
    }
  })
  const busiest = Math.max(...groups.map((group) => group.volume))
  const w = (aspect / count) * 0.62
  return {
    aspect,
    spots: groups.flatMap(({ x, open, close, high, low, volume }): Spot[] => {
      const tall = (volume / busiest) * 0.13
      return [
        // O pavio vai da máxima à mínima; o corpo fica dentro dele, fora do centro.
        { x, y: (high + low) / 2, w: 0, h: low - high, wick: low - high, tone: 1, hot: close > open },
        { x, y: (open + close) / 2, w, h: Math.max(0.006, Math.abs(open - close)), wick: 0.001, tone: 1, hot: close > open },
        { x, y: 0.5 - tall / 2, w, h: tall, wick: 0, tone: 0, hot: false, base: true },
      ]
    }),
    line: groups.map(({ x, mean }) => ({ x, y: mean })),
  }
}

export function build(name: FigureName, rows: number, aspect: number): Figure {
  switch (name) {
    case 'bolsa': return market(aspect)
    case 'serie': return series(aspect)
    case 'servidores': return servers(Math.round(rows * 0.62))
    case 'pulso': return pulse(Math.round(rows * 0.68))
    case 'carro': return car(Math.round(rows * 0.6))
    case 'grafico': return chart(rows)
    case 'oi': return hello(Math.round(rows * 0.66))
  }
}
