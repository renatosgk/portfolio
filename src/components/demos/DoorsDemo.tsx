import { useState } from 'react'

const ROLES = ['Cliente', 'Funcionário', 'Administrador'] as const
/** Permissões descritas no README da API. `from`: a partir de qual perfil a porta abre. */
const DOORS = [
  { label: 'Acompanhar uma ordem de serviço', from: 0 },
  { label: 'Perguntar ao assistente de IA', from: 0 },
  { label: 'Gerenciar clientes e pagamentos', from: 1 },
  { label: 'Cadastrar funcionários', from: 2 },
]

export default function DoorsDemo() {
  const [role, setRole] = useState(0)
  return (
    <div className="demo demo-doors">
      <fieldset>
        <legend>Entrar como</legend>
        {ROLES.map((name, i) => (
          <label key={name}>
            <input type="radio" name="perfil" checked={role === i} onChange={() => setRole(i)} />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      <ul className="doors" aria-live="polite">
        {DOORS.map(({ label, from }) => {
          const open = role >= from
          return (
            <li key={label} className={open ? 'is-open' : ''}>
              <p>{open ? label : <span className="sr-only">{label}: sem permissão</span>}</p>
              <i className="shoji shoji-left" aria-hidden="true" />
              <i className="shoji shoji-right" aria-hidden="true" />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
