const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Sem placa de vídeo, o navegador desenha pelo processador e a rolagem engasga. */
const hasGpu = () => {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(gl)
}

/** Versão parada: imagens no lugar da cena e a história em texto corrido. */
export const calm = reduced || !hasGpu()

export const goCalm = () => document.documentElement.classList.add('is-calm')
if (calm) goCalm()
