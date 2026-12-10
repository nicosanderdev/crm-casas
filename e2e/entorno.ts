import { readFileSync } from 'node:fs'

export function leerEnv(archivo: string): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const linea of readFileSync(archivo, 'utf8').split('\n')) {
    const limpio = linea.trim()
    if (!limpio || limpio.startsWith('#')) continue
    const corte = limpio.indexOf('=')
    if (corte === -1) continue
    vars[limpio.slice(0, corte)] = limpio.slice(corte + 1)
  }
  return vars
}

export function operador(): { email: string; password: string } {
  const env = leerEnv('operador.env')
  return { email: env.OPERATOR_EMAIL, password: env.OPERATOR_PASSWORD }
}

export function stack(nombre: 'uso' | 'prueba'): { url: string; publishable: string; secret: string } {
  const env = leerEnv(`${nombre}/supabase/.env`)
  const prefijo = nombre === 'uso' ? 'USO' : 'PRUEBA'
  return {
    url: nombre === 'uso' ? 'http://127.0.0.1:54321' : 'http://127.0.0.1:54421',
    publishable: env[`${prefijo}_PUBLISHABLE_KEY`],
    secret: env[`${prefijo}_SECRET_KEY`],
  }
}
