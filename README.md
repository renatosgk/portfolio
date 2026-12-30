# Portfólio de Renato Kenji Sugaki

> Cuido do que não aparece.

Na abertura, um código é escrito ao lado da foto e cada linha faz aparecer um pedaço da página, até desenhar um ano do S&P 500 em candles, as barras dos gráficos de bolsa. Os preços são do Yahoo Finance e ficam salvos em `src/data/sp500.ts`. Com a rolagem, os mesmos candles se remontam na trajetória e no desenho de cada projeto.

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

Quem prefere menos movimento vê as figuras prontas, sem transição.
