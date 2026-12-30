import { useState } from 'react'

const ROLES = ['Cliente', 'Funcionário', 'Administrador'] as const
/** Permissões descritas no README da API. `from`: a partir de qual perfil a ação é liberada. */
const ACTIONS = [
  { label: 'Acompanhar uma ordem de serviço', from: 0 },
  { label: 'Perguntar ao assistente de IA', from: 0 },
  { label: 'Gerenciar clientes e pagamentos', from: 1 },
  { label: 'Cadastrar funcionários', from: 2 },
]

export default function AccessDemo() {
  const [role, setRole] = useState(0)
  return (
    <div className="access">
      <fieldset>
        <legend>Entrar como</legend>
        {ROLES.map((name, i) => (
          <label key={name}>
            <input type="radio" name="perfil" checked={role === i} onChange={() => setRole(i)} />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      <ul aria-live="polite">
        {ACTIONS.map(({ label, from }) => (
          <li key={label} className={role >= from ? 'is-open' : ''}>
            {label}{role < from && <span className="sr-only"> (sem permissão)</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
