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

function numeroDaCarta(nome) {
  return [...nome].reduce((total, letra) => (total * 31 + letra.charCodeAt(0)) >>> 0, 7)
}

function criarMascote(nome) {
  const numero = numeroDaCarta(nome)
  const tipo = numero % 4
  const cores = ['#6d4b3a', '#6e587c', '#9a5e45', '#456b68']
  const cor = cores[tipo]
  const detalhes = [
    '<path d="M36 51L28 24l23 13M104 51l8-27-23 13"/><circle cx="70" cy="67" r="31"/><path d="M51 64q7-9 14 0m10 0q7-9 14 0M64 77q6 6 12 0"/><circle cx="59" cy="62" r="2.5" fill="#17253a"/><circle cx="81" cy="62" r="2.5" fill="#17253a"/>',
    '<path d="M39 55Q23 14 58 35Q70 24 82 35Q117 14 101 55"/><ellipse cx="70" cy="69" rx="35" ry="31"/><circle cx="57" cy="65" r="10"/><circle cx="83" cy="65" r="10"/><circle cx="57" cy="65" r="3" fill="#17253a"/><circle cx="83" cy="65" r="3" fill="#17253a"/><path d="M65 78l5-5 5 5-5 5z"/>',
    '<path d="M39 52Q34 24 58 37Q70 29 82 37Q106 24 101 52"/><circle cx="70" cy="69" r="31"/><path d="M52 65q7-8 14 0m10 0q7-8 14 0M64 78q6 5 12 0"/><circle cx="59" cy="63" r="3" fill="#17253a"/><circle cx="81" cy="63" r="3" fill="#17253a"/>',
    '<path d="M43 52Q45 22 60 38Q70 29 80 38Q95 22 97 52"/><ellipse cx="70" cy="69" rx="33" ry="31"/><path d="M52 63q8-10 16 0m4 0q8-10 16 0M64 78q6 6 12 0"/><circle cx="59" cy="62" r="3" fill="#17253a"/><circle cx="81" cy="62" r="3" fill="#17253a"/>'
  ][tipo]
  const lado = numero % 2 ? 'right' : 'left'
  return `<svg class="mascote mascote-${lado}" viewBox="0 0 140 150" role="img" aria-label="Mascote ilustrado da carta de ${nome}"><g fill="${cor}22" stroke="${cor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${detalhes}<path d="M70 100v28M57 127q13 8 26 0"/><path d="M25 119q-10-18-20 0m125 0q10-18 20 0"/></g><g class="rabiscos" fill="none" stroke="#b87842" stroke-width="1.5"><path d="M7 36q13-11 22 0q-9 10-22 0zM111 32q13-11 22 0q-9 10-22 0z"/><path d="M14 105q9-15 18 0q-9 15-18 0z"/><path d="M113 112q8-14 16 0q-8 14-16 0z"/></g><g fill="#b87842"><path d="M17 72l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M119 72l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></g></svg>`
}
document.addEventListener('keydown', evento => { if (evento.key === 'Tab') document.body.classList.add('teclado') })
document.addEventListener('pointerdown', () => document.body.classList.remove('teclado'))

// Cenário decorativo: tempo real, sem acessar os dados das cartas.
const ambiente = document.createElement('canvas')
ambiente.className = 'ambiente'
buscar('.ceu').append(ambiente)
const ctx = ambiente.getContext('2d')
let quadro = 0
let tempo = 0
let anterior = 0
let largura = 0
let altura = 0
const luzes = Array.from({ length: 42 }, () => ({
  x: Math.random(), y: Math.random(), fase: Math.random() * Math.PI * 2,
  raio: 1 + Math.random() * 1.7, velocidade: .5 + Math.random()
}))
function dimensionar() {
  largura = innerWidth
  altura = innerHeight
  const escala = Math.min(devicePixelRatio || 1, 1.5)
  ambiente.width = largura * escala
  ambiente.height = altura * escala
  ctx?.setTransform(escala, 0, 0, escala, 0, 0)
}
function desenhar(agora) {
  quadro = 0
  if (document.hidden || !ctx) return
  tempo += anterior ? Math.min((agora - anterior) / 1000, .05) : 0
  anterior = agora
  ctx.clearRect(0, 0, largura, altura)
  for (let faixa = 0; faixa < 5; faixa++) {
    const gradiente = ctx.createLinearGradient(0, 0, 0, altura * .55)
    gradiente.addColorStop(0, 'rgba(83,215,195,0)')
    gradiente.addColorStop(.5, 'rgba(83,215,195,.07)')
    gradiente.addColorStop(1, 'rgba(145,127,220,0)')
    ctx.fillStyle = gradiente
    ctx.beginPath()
    for (let x = -30; x <= largura + 30; x += 24) {
      const y = altura * .18 + Math.sin(x / largura * 5 + tempo * .25 + faixa * .35) * altura * .09 + faixa * 15
      if (x === -30) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.lineTo(largura + 30, altura * .55)
    ctx.lineTo(-30, altura * .55)
    ctx.closePath()
    ctx.fill()
  }
  for (let ave = 0; ave < 7; ave++) {
    const x = ((tempo * 26 + ave * 32) % (largura + 240)) - 120
    const y = altura * .66 + Math.abs(ave - 3) * 10 + Math.sin(tempo * .8 + ave) * 9
    const asa = Math.sin(tempo * 6 + ave * .7) * 6
    ctx.strokeStyle = 'rgba(4,19,38,.65)'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(x - 9, y - asa)
    ctx.quadraticCurveTo(x - 4, y - 3, x, y)
    ctx.quadraticCurveTo(x + 4, y - 3, x + 9, y - asa)
    ctx.stroke()
  }
  // Bancos de névoa deslizando acima das montanhas.
  for (let n = 0; n < 3; n++) {
    const x = largura * (.2 + n * .3 + Math.sin(tempo * .12 + n * 2) * .16)
    const y = altura * (.74 + Math.sin(tempo * .18 + n) * .035)
    const halo = ctx.createRadialGradient(x, y, 0, x, y, largura * .34)
    halo.addColorStop(0, 'rgba(159,196,225,.10)')
    halo.addColorStop(1, 'rgba(159,196,225,0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, largura, altura)
  }
  for (const luz of luzes) {
    const x = luz.x * largura + Math.sin(tempo * .5 * luz.velocidade + luz.fase) * 42
    const y = altura * (.65 + luz.y * .30) + Math.cos(tempo * .6 + luz.fase) * 26
    const brilho = .25 + .65 * (Math.sin(tempo * 1.6 + luz.fase) + 1) / 2
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 12)
    halo.addColorStop(0, `rgba(255,214,133,${brilho})`)
    halo.addColorStop(.2, `rgba(255,199,105,${brilho * .3})`)
    halo.addColorStop(1, 'rgba(255,199,105,0)')
    ctx.fillStyle = halo
    ctx.fillRect(x - 12, y - 12, 24, 24)
    ctx.beginPath()
    ctx.arc(x, y, luz.raio, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255,230,169,${brilho})`
    ctx.fill()
  }
  // Uma estrela cadente a cada 11 segundos, alternando a posição.
  const ciclo = tempo % 11
  if (ciclo < 1.7) {
    const origem = (Math.floor(tempo / 11) % 3) * .2 + .25
    const x = largura * origem + ciclo * largura * .22
    const y = altura * .10 + ciclo * altura * .17
    const rastro = ctx.createLinearGradient(x - 100, y - 48, x, y)
    rastro.addColorStop(0, 'transparent')
    rastro.addColorStop(1, `rgba(255,235,197,${Math.sin(ciclo / 1.7 * Math.PI)})`)
    ctx.strokeStyle = rastro
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x - 100, y - 48)
    ctx.lineTo(x, y)
    ctx.stroke()
  }
  quadro = requestAnimationFrame(desenhar)
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !quadro) {
    anterior = 0
    quadro = requestAnimationFrame(desenhar)
  }
})
window.addEventListener('resize', dimensionar)
dimensionar()
quadro = requestAnimationFrame(desenhar)
fetch('./paisagem.svg').then(resposta => resposta.text()).then(texto => {
  const documento = new DOMParser().parseFromString(texto, 'image/svg+xml')
  const paisagem = documento.documentElement
  if (paisagem.localName !== 'svg') return
  paisagem.querySelectorAll('style').forEach(estilo => estilo.remove())
  paisagem.classList.add('paisagem-viva')
  buscar('.ceu').append(document.importNode(paisagem, true))
  buscar('.ceu').classList.add('com-paisagem')
}).catch(() => {})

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
    buscar('#ilustracao-carta').replaceChildren()
    buscar('#ilustracao-carta').insertAdjacentHTML('beforeend', criarMascote(carta.nome))
    document.body.classList.toggle('romantica', carta.especial === true)
    tela('entrega')
    envelope.focus({ preventScroll: true })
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
  ponto.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*92}%;opacity:${Math.random()*.65+.2};--duracao:${3+Math.random()*6}s;--atraso:-${Math.random()*8}s`
  buscar('#estrelas').append(ponto)
}
