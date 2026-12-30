/** O código da abertura. Cada linha faz aparecer um pedaço da página. */
export const LINE = 'Cuido do que não aparece.'

/** O que o print escreve na faixa azul. */
export const WANTED = 'Procurando vaga de backend ou dados.'

export const SCRIPT = `renato = Dev('Renato Kenji Sugaki')
renato.foto.show()
renato.diz('${LINE}')
renato.stack = ['Java', 'C#', 'Python', 'SQL']
renato.contato.show()
print(renato.procura)

df = yf.download('^GSPC', period='1y')
grafico(df).show()`

/** Quanto de um trecho já foi escrito, de 0 a 1. */
const span = (from: string, to = from) => {
  const start = SCRIPT.indexOf(from)
  const end = SCRIPT.indexOf(to) + to.length
  return (typed: number) => Math.min(1, Math.max(0, (typed - start) / (end - start)))
}

export const progress = {
  photo: span('renato.foto.show()'),
  line: span(LINE),
  stack: span("['Java', 'C#', 'Python', 'SQL']"),
  contact: span('renato.contato.show()'),
  wanted: span('print(renato.procura)'),
  chart: span("'^GSPC'", 'grafico(df).show()'),
}
