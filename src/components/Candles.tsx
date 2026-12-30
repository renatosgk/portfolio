import { useEffect, useRef } from 'react'
import { calm } from '../calm'
import { createEngine } from '../candles/engine'
import { loadFont } from '../candles/figures'

/** Um canvas fixo para a página toda: os mesmos candles formam todas as figuras. */
export default function Candles() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    let frame = 0
    let stop = () => {}
    let gone = false
    loadFont().then(() => {
      if (gone) return
      const engine = createEngine(canvas, calm)
      engine.resize()
      const loop = (time: number) => {
        engine.render(time)
        frame = requestAnimationFrame(loop)
      }
      frame = requestAnimationFrame(loop)
      const watch = new ResizeObserver(engine.resize)
      watch.observe(canvas)
      const move = (event: PointerEvent) => {
        if (event.pointerType === 'mouse') Object.assign(engine.pointer, { x: event.clientX, y: event.clientY })
      }
      const leave = () => Object.assign(engine.pointer, { x: -999, y: -999 })
      addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', leave)
      stop = () => {
        watch.disconnect()
        removeEventListener('pointermove', move)
        document.documentElement.removeEventListener('pointerleave', leave)
      }
    })
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      stop()
    }
  }, [])

  return <canvas ref={ref} className="candles" aria-hidden="true" />
}
