import chart from '../../assets/btc-sp500.jpg'
import { useSeen } from '../../hooks'

export default function ChartDemo() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.45)
  return (
    <div ref={ref} className={seen ? 'demo demo-chart is-seen' : 'demo demo-chart'}>
      <img src={chart} width={1400} height={917} loading="lazy" alt="Painel do projeto: gráficos do S&P 500 e do Bitcoin com Ichimoku e EMA 20" />
    </div>
  )
}
