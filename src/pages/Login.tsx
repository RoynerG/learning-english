import { hasLocal, useSync } from '../lib/api'
import { AccountForm } from '../ui/Account'
import { Toto } from '../ui/Toto'

/** Puerta de entrada: sin sesión no se ve nada más. */
export function Login() {
  const { msg } = useSync()
  return <main className="player" style={{ maxWidth: '27rem' }}><div className="stack tight" style={{ justifyItems: 'center', textAlign: 'center', paddingTop: '1rem' }}><Toto size={150} look smoke /><h1 style={{ fontSize: '2.4rem' }}>Andén</h1><p className="soft">Aprende inglés con Toto, de A1 a C2</p></div>
    {msg && <p className="note" role="status">{msg}</p>}{!msg && hasLocal() && <p className="note">Tu progreso de este dispositivo sigue aquí. Entra o crea tu cuenta y se guardará en ella.</p>}
    <section className="card"><AccountForm gate /></section></main>
}
