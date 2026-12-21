import { derivar } from './cripto.js'

const buscar = seletor => document.querySelector(seletor)
const form = buscar('form')
const ra = buscar('#ra')
const nomeEntrada = buscar('#nomeEntrada')
const enviar = buscar('.acao')
const sair = buscar('#sair')
const envelope = buscar('#envelope')
const erro = buscar('#erro')
const bytes = base64 => Uint8Array.from(atob(base64), c => c.charCodeAt(0))
let carta
let abertura
let sessao = 0

function tela(id) {
  for (const secao of document.querySelectorAll('section')) secao.hidden = secao.id !== id
  sair.hidden = id === 'entrada'
  window.scrollTo(0, 0)
}

form.onsubmit = async evento => {
  evento.preventDefault()
  if (enviar.disabled) return
  const atual = ++sessao
  erro.textContent = ''
  enviar.disabled = true
  enviar.firstElementChild.textContent = 'Abrindo…'
  try {
    // Baixa o mesmo arquivo para todos. Nenhuma credencial vai para o servidor.
    const resposta = await fetch('./cartas.json', { cache: 'no-store' })
    const { salt, cartas } = await resposta.json()
    const { id, chave } = await derivar(ra.value, bytes(salt))
    const registro = cartas[id]
    if (!registro) throw Error()
    const dados = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes(registro.iv) }, chave, bytes(registro.dados)
    )
    if (atual !== sessao) return
    carta = JSON.parse(new TextDecoder().decode(dados))
    form.reset()
    buscar('#nome').textContent = carta.nome.split(' ')[0]
    document.body.classList.toggle('romantica', carta.especial === true)
    tela('entrega')
    envelope.focus()
  } catch {
    if (atual === sessao) erro.textContent = 'R.A. ou código incorretos'
  } finally {
    enviar.disabled = false
    enviar.firstElementChild.textContent = 'Abrir minha carta'
  }
}

envelope.onclick = () => {
  if (envelope.classList.contains('aberto')) return
  envelope.classList.add('aberto')
  envelope.setAttribute('aria-label', 'Carta aberta')
  abertura = setTimeout(() => {
    // Mantém as quebras de linha sem interpretar HTML da carta.
    const partes = carta.texto.trim().replace(/\r/g, '').split(/\n\s*\n/)
    if (/^(Com carinho|Com todo o meu amor)/.test(partes.at(-1))) partes.pop()
    buscar('#texto').replaceChildren(...partes.map((parte, indice) => {
      const p = document.createElement('p')
      p.textContent = parte
      if (!indice) p.className = 'saudacao'
      return p
    }))
    buscar('#despedida').textContent = carta.especial ? 'Com todo o meu amor,' : 'Com carinho,'
    buscar('#dedicatoria').textContent = carta.especial ? 'Seu namorado · Sempre torcendo por você ♡' : 'O monitor · Com orgulho da sua caminhada'
    tela('leitura')
    sair.focus({ preventScroll: true })
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1300)
}

function limpar() {
  sessao++
  clearTimeout(abertura)
  carta = null
  document.body.classList.remove('romantica')
  envelope.classList.remove('aberto')
  buscar('#nome').textContent = buscar('#texto').textContent = erro.textContent = ''
  form.reset()
  tela('entrada')
}
sair.onclick = () => { limpar(); ra.focus() }
window.addEventListener('pagehide', limpar)
buscar('#guardar').onclick = () => window.print()

// Estrelas decorativas, sem imagens ou fontes externas.
for (let i = 0; i < 145; i++) {
  const ponto = document.createElement('i')
  ponto.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*92}%;opacity:${Math.random()*.65+.2}`
  buscar('#estrelas').append(ponto)
}
