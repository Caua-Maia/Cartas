// O navegador e o gerador usam exatamente a mesma normalização.
export function normalizar(ra) {
  return ra.trim().replaceAll('.', '').replace(/^0+(?=\d)/, '')
}

export async function derivar(ra, salt) {
  const senha = normalizar(ra)
  const base = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']
  )
  // A primeira metade identifica a carta. Só a segunda vira chave.
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000
  }, base, 512)
  const id = btoa(String.fromCharCode(...new Uint8Array(bits, 0, 32)))
  const chave = await crypto.subtle.importKey(
    'raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']
  )
  return { id, chave }
}
