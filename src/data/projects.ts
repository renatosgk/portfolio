import type { FigureName } from '../candles/figures'

export interface Project {
  id: string
  name: string
  figure: FigureName
  /** A dor, na voz de quem a sente. */
  question: string
  answer: string
  stack: string[]
  links: { label: string; href: string }[]
}

export const projects: Project[] = [
  {
    id: 'orbitx',
    name: 'OrbitX',
    figure: 'servidores',
    question: 'E se o servidor avisasse antes de queimar?',
    answer:
      'O OrbitX acompanha a temperatura e o consumo de datacenters. O alerta entra em uma fila, e a API segue livre enquanto o e-mail sai. Um assistente de IA responde perguntas sobre a infraestrutura. Fizemos em quatro pessoas, na Global Solution da FIAP.',
    stack: ['Java', 'Spring Boot', 'Spring AI', 'RabbitMQ', 'Oracle', 'Docker', 'C#', 'React Native'],
    links: [
      { label: 'Ver código', href: 'https://github.com/renatosgk/OrbitX.API' },
      { label: 'Versão em C#', href: 'https://github.com/renatosgk/OrbitX.CSHARP' },
      { label: 'Assistir ao vídeo', href: 'https://youtu.be/qlj06KPGymE' },
    ],
  },
  {
    id: 'lume',
    name: 'LUME',
    figure: 'pulso',
    question: 'Como está quem trabalha, além da entrega?',
    answer:
      'O LUME junta o batimento e a temperatura, lidos por sensores, com um check-in emocional. Dessa mistura sai um relatório de bem-estar.',
    stack: ['Java', 'Spring Boot', 'Spring Security', 'Oracle', 'ThingSpeak'],
    links: [{ label: 'Ver código', href: 'https://github.com/renatosgk/lume' }],
  },
  {
    id: 'osfacil',
    name: 'OS Fácil',
    figure: 'carro',
    question: 'Quem pode mexer em quê na oficina?',
    answer:
      'O OS Fácil cuida das ordens de serviço de oficinas mecânicas, do cadastro do veículo ao pagamento. Cada pessoa entra com o seu perfil e só alcança o que é dela.',
    stack: ['Java', 'Spring Boot', 'Spring Security', 'Oracle', 'Angular'],
    links: [
      { label: 'Abrir o site', href: 'https://osfacil-angular.vercel.app' },
      { label: 'Ver código', href: 'https://github.com/renatosgk/Os-Facil.API' },
    ],
  },
  {
    id: 'bitcoin',
    name: 'Bitcoin × S&P 500',
    figure: 'grafico',
    question: 'O Bitcoin segue a bolsa ou anda sozinho?',
    answer:
      'Aqui os candles voltam a ser candles. O painel coleta os preços no Yahoo Finance, calcula Ichimoku e EMA 20 e põe os dois mercados lado a lado, em gráficos interativos.',
    stack: ['Python', 'Pandas', 'Plotly', 'SQL'],
    links: [{ label: 'Ver código', href: 'https://github.com/renatosgk/BTC-X-SP500' }],
  },
]
