import type { ReactNode } from 'react'
import { useSeen } from '../hooks'

export default function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.2)
  return <div ref={ref} className={`reveal ${seen ? 'is-seen' : ''} ${className}`}>{children}</div>
}
