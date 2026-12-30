import type { ComponentType } from 'react'
import ChartDemo from '../components/demos/ChartDemo'
import DoorsDemo from '../components/demos/DoorsDemo'
import OrbitDemo from '../components/demos/OrbitDemo'
import PulseDemo from '../components/demos/PulseDemo'

export interface Project {
  name: string
  /** A dor, na voz de quem a sente. */
  question: string
  answer: string
  stack: string[]
  links: { label: string; href: string }[]
  Demo: ComponentType
}

export const projects: Project[] = [
  {
    name: 'OrbitX',
    question: 'E se o servidor avisasse antes de queimar?',
    answer:
      'O OrbitX acompanha a temperatura e o consumo de datacenters em tempo real. O alerta passa por uma fila, e a API segue livre enquanto o e-mail sai. Um assistente de IA responde perguntas sobre a infraestrutura. Feito em grupo de quatro na Global Solution da FIAP.',
    stack: ['Java', 'Spring Boot', 'Spring AI', 'RabbitMQ', 'Oracle', 'React Native'],
    links: [
      { label: 'Ver código', href: 'https://github.com/renatosgk/OrbitX.API' },
      { label: 'Versão em C#', href: 'https://github.com/renatosgk/OrbitX.CSHARP' },
      { label: 'Assistir ao vídeo', href: 'https://youtu.be/qlj06KPGymE' },
    ],
    Demo: OrbitDemo,
  },
  {
    name: 'OS Fácil',
    question: 'Quem pode abrir cada porta da oficina?',
    answer:
      'O OS Fácil cuida das ordens de serviço de oficinas mecânicas, do cadastro do veículo ao pagamento. Cada pessoa entra com o seu perfil e só alcança o que é dela. Troque o perfil e veja as portas.',
    stack: ['Java', 'Spring Boot', 'Spring Security', 'JWT', 'Oracle', 'Angular'],
    links: [
      { label: 'Abrir o site', href: 'https://osfacil-angular.vercel.app' },
      { label: 'Ver código', href: 'https://github.com/renatosgk/Os-Facil.API' },
    ],
    Demo: DoorsDemo,
  },
  {
    name: 'Bitcoin × S&P 500',
    question: 'O Bitcoin segue a bolsa ou anda sozinho?',
    answer:
      'Um painel que coleta os preços no Yahoo Finance, calcula Ichimoku e EMA 20 e põe os dois mercados lado a lado, em gráficos interativos.',
    stack: ['Python', 'Pandas', 'pandas_ta', 'Plotly'],
    links: [{ label: 'Ver código', href: 'https://github.com/renatosgk/BTC-X-SP500' }],
    Demo: ChartDemo,
  },
  {
    name: 'LUME',
    question: 'Como está quem trabalha, além da entrega?',
    answer:
      'O LUME junta o batimento e a temperatura, lidos por sensores, com um check-in emocional. Dessa mistura sai um relatório de bem-estar.',
    stack: ['Java', 'Spring Boot', 'JWT', 'Oracle', 'ThingSpeak'],
    links: [{ label: 'Ver código', href: 'https://github.com/renatosgk/lume' }],
    Demo: PulseDemo,
  },
]
