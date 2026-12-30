import { useEffect, useRef, useState } from 'react'

/** Verdadeiro depois que o elemento entra na tela pela primeira vez. */
export function useSeen<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ref.current || seen) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [seen, threshold])
  return [ref, seen] as const
}
