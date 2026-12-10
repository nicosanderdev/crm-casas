import { useState, type FormEvent } from 'react'
import { supabase } from '../cliente'

export function Ingreso() {
  const [email, setEmail] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')

  async function entrar(evento: FormEvent) {
    evento.preventDefault()
    setError('')
    const { error: fallo } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: contrasena,
    })
    if (fallo) setError('El email o la contraseña no sirven.')
  }

  return (
    <main>
      <h1>CRM</h1>
      <form onSubmit={(evento) => void entrar(evento)}>
        <label>
          Email
          <input type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            value={contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
            required
          />
        </label>
        <button type="submit">Entrar</button>
        {error ? (
          <p className="alerta" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </main>
  )
}
