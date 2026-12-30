import { useEffect, useRef } from 'react'
import { calm, goCalm } from '../scene/calm'
import { publish, readScroll } from '../scene/journey'
import type { Stage } from '../scene/stage'

const INTRO = 1900

/** A cena 3D fica fixa atrás da página: aparece no topo e volta no contato. */
export default function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || calm) return
    const mobile = matchMedia('(max-width: 767px)').matches
    const fine = matchMedia('(pointer: fine)').matches
    let stage: Stage | null = null
    let alive = true
    let frame = 0
    let born = 0
    let last = performance.now()
    const now = readScroll()
    const eased = { progress: now.progress, finale: now.finale }
    const aim = { x: 0, y: 0 }
    const pointer = { x: 0, y: 0 }

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (time - last) / 1000)
      last = time
      const target = readScroll()
      // Suaviza os degraus da roda do mouse no mesmo ritmo em qualquer tela.
      const follow = 1 - Math.exp(-dt * 7)
      eased.progress += (target.progress - eased.progress) * follow
      eased.finale += (target.finale - eased.finale) * follow
      pointer.x += (aim.x - pointer.x) * follow * 0.4
      pointer.y += (aim.y - pointer.y) * follow * 0.4
      publish(eased)
      if (!stage || target.covered) return
      const intro = Math.min(1, Math.max(0, time - born) / INTRO + eased.progress * 12)
      stage.render({ progress: eased.progress, finale: eased.finale, seconds: time / 1000, pointer, intro })
    }
    frame = requestAnimationFrame(loop)

    const onMove = (event: PointerEvent) => {
      aim.x = (event.clientX / innerWidth - 0.5) * 2
      aim.y = (event.clientY / innerHeight - 0.5) * 2
    }
    if (fine) addEventListener('pointermove', onMove, { passive: true })
    const watch = new ResizeObserver(() => stage?.resize(canvas.clientWidth, canvas.clientHeight))

    import('../scene/stage')
      .then(({ createStage }) => createStage(canvas, mobile))
      .then((created) => {
        if (!alive) return created.dispose()
        stage = created
        stage.resize(canvas.clientWidth, canvas.clientHeight)
        watch.observe(canvas)
        born = performance.now() + 150
        canvas.classList.add('is-ready')
      })
      .catch((error: unknown) => {
        console.warn('Cena 3D indisponível', error)
        cancelAnimationFrame(frame)
        if (alive) goCalm()
      })

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      watch.disconnect()
      removeEventListener('pointermove', onMove)
      stage?.dispose()
    }
  }, [])

  return <canvas ref={ref} className="backdrop" aria-hidden="true" />
}
