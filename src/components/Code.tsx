import { SCRIPT } from '../script'

const TOKENS = SCRIPT.split(/('[^']*')/).map((text, i) => ({ text, kind: i % 2 ? 'string' : undefined }))

/** O código sendo escrito, até a letra `typed`. */
export default function Code({ typed }: { typed: number }) {
  let start = 0
  return (
    <div className="code" data-clear aria-hidden="true">
      <b>renato.py</b>
      <pre>
        {TOKENS.map(({ text, kind }, i) => {
          const shown = Math.min(text.length, Math.max(0, typed - start))
          const here = typed === 0 ? i === 0 : typed > start && typed <= start + text.length
          start += text.length
          return (
            <span key={i} className={kind}>
              {text.slice(0, shown)}
              {here && <i className="caret" />}
              <span className="untyped">{text.slice(shown)}</span>
            </span>
          )
        })}
      </pre>
    </div>
  )
}
