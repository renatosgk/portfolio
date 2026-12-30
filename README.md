# Portfólio de Renato Kenji Sugaki

> Cuido do que não aparece.

**[renatokenji.vercel.app](https://renatokenji.vercel.app)** | [Currículo em PDF](https://renatokenji.vercel.app/curriculo.pdf) | [LinkedIn](https://www.linkedin.com/in/renato-kenji)

[![Abertura do site: a foto de Renato diante de um gráfico de candles, com o código que monta a página ao lado](public/og.jpg)](https://renatokenji.vercel.app)

Sou desenvolvedor, formado em Análise e Desenvolvimento de Sistemas pela FIAP. Trabalho com backend em Java e C# e com dados em Python, e procuro uma vaga em uma dessas áreas.

## Projetos no site

| Projeto | O que faz | Feito com |
|---|---|---|
| [OrbitX](https://github.com/renatosgk/OrbitX.API) | Acompanha datacenters e envia alertas por fila | Java, Spring Boot, RabbitMQ, Oracle |
| [OrbitX em C#](https://github.com/renatosgk/OrbitX.CSHARP) | API de datacenters e alertas em Clean Architecture | C#, ASP.NET Core, Oracle |
| [LUME](https://github.com/renatosgk/lume) | Junta dados de sensores a um check-in emocional | Java, Spring Boot, ThingSpeak |
| [OS Fácil](https://github.com/renatosgk/Os-Facil.API) | Cuida das ordens de serviço de oficinas mecânicas | Java, Spring Security, Oracle, Angular |
| [Bitcoin × S&P 500](https://github.com/renatosgk/BTC-X-SP500) | Compara os dois mercados em gráficos interativos | Python, Pandas, Plotly |

## Como o site funciona

Na abertura, um código é escrito ao lado da foto e cada linha faz aparecer um pedaço da página, até desenhar um ano do S&P 500 em candles, as barras dos gráficos de bolsa. Com a rolagem, os mesmos candles se remontam na trajetória e no desenho de cada projeto.

Os preços são reais, do Yahoo Finance, e ficam salvos em `src/data/sp500.ts`: o gráfico não é ao vivo. Quem prefere menos movimento vê as figuras prontas, sem transição.

Feito com React, TypeScript, Vite, Canvas 2D e CSS puro.

## Rodar localmente

```bash
npm install
npm run dev
```

`npm run build` verifica os tipos e gera o site em `dist/`.

## Onde editar

| O que mudar | Arquivo |
|---|---|
| Abertura | `src/components/Hero.tsx` |
| Código da abertura | `src/script.ts` |
| Trajetória em gráfico | `src/components/Path.tsx` |
| Projetos | `src/data/projects.ts` |
| Contatos e linha do tempo | `src/data/profile.ts` |
| Desenhos feitos de candles | `src/candles/figures.ts` |
| Movimento e cores dos candles | `src/candles/engine.ts` |
| Cores e fonte da página | topo de `src/styles.css` |
| Foto | `src/assets/renato.webp` (fundo transparente) |
| Currículo | `curriculo/curriculo.html`; `swift curriculo/gerar.swift` refaz o `public/curriculo.pdf` no macOS |

## Publicação

A Vercel publica no site tudo o que entra na `master`.
