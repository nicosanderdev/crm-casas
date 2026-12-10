const SIN_ACENTO: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }

export function plegar(texto: string): string {
  return texto.toLocaleLowerCase('es').replace(/[áéíóú]/g, (letra) => SIN_ACENTO[letra] ?? letra)
}

export function fragmentoDe(texto: string): string {
  return plegar(texto.trim())
}

export function campoContiene(campo: string, fragmentoPlegado: string): boolean {
  return plegar(campo).includes(fragmentoPlegado)
}
