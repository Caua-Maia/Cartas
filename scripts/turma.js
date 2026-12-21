import ExcelJS from 'exceljs'
import { randomInt, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, renameSync } from 'node:fs'
import { derivar, normalizar } from '../docs/cripto.js'

const csv = 'codigos.csv'
const alfabeto = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const cabecalho = 'RA;Codigo;Turma;Nome'
const preparar = process.argv[2] === 'preparar'

async function lerTurmas() {
  const livro = new ExcelJS.Workbook()
  await livro.xlsx.readFile('Lista_de_Nomes_da_turma.xlsx')
  const alunos = []
  const vistos = new Set()
  for (const [turma, total] of [['Vespertino', 23], ['Matutino', 17]]) {
    const aba = livro.getWorksheet(turma)
    if (!aba) throw Error('Aba ausente: ' + turma)
    let quantidade = 0
    // Inclui a primeira linha, pois a planilha não tem cabeçalho.
    aba.eachRow((linha, numero) => {
      const ra = linha.getCell(1).text.trim()
      const nome = linha.getCell(2).text.trim()
      if (!ra && !nome) return
      if (!/^\d{3}\.\d{6}$/.test(ra) || !nome || /[<>:"/\\|?*\r\n]/.test(nome) || vistos.has(normalizar(ra))) {
        throw Error(turma + ', linha ' + numero + ': confira o nome e o R.A. (único).')
      }
      vistos.add(normalizar(ra))
      alunos.push({ turma, ra, nome, arquivo: 'cartas/' + ra + ' - ' + nome + '.txt' })
      quantidade++
    })
    console.log(turma, quantidade)
    if (quantidade !== total) throw Error('Esperava ' + total + ' alunos em ' + turma)
  }
  return alunos
}

function carregarCodigos(alunos) {
  return
  /* Códigos foram desativados. O acesso usa somente o R.A. */
  if (!existsSync(csv)) {
    if (!preparar || alunos.some(a => existsSync(a.arquivo))) throw Error('Falta codigos.csv. Restaure o backup ou prepare a turma primeiro.')
    writeFileSync(csv, '\uFEFF' + cabecalho + '\r\n', { flag: 'wx' })
  }
  const linhas = readFileSync(csv, 'utf8').trim().split(/\r?\n/)
  if (linhas.shift() !== cabecalho) throw Error('Cabeçalho inválido em codigos.csv.')
  const codigos = new Map()
  const usados = new Set()
  for (const linha of linhas) {
    const [ra, codigo] = linha.split(';')
    if (!/^\d{3}\.\d{6}$/.test(ra) || codigos.has(ra) || usados.has(codigo) ||
        codigo?.length !== 8 || [...codigo].some(c => !alfabeto.includes(c))) {
      throw Error('Confira o formato e as duplicatas em codigos.csv.')
    }
    codigos.set(ra, codigo)
    usados.add(codigo)
  }
  const novos = []
  for (const aluno of alunos) {
    const { ra, nome, turma, arquivo } = aluno
    if (!codigos.has(ra)) {
      if (!preparar || existsSync(arquivo)) throw Error('Código ausente. Confira o backup ou execute npm run preparar.')
      let codigo
      do {
        codigo = Array.from({ length: 8 }, () => alfabeto[randomInt(alfabeto.length)]).join('')
      } while (usados.has(codigo))
      usados.add(codigo)
      codigos.set(ra, codigo)
      novos.push([ra, codigo, turma, '"' + nome + '"'].join(';'))
    }
    aluno.codigo = codigos.get(ra)
  }
  // Apenas acrescenta os novos registros. Nunca recria os anteriores.
  if (novos.length) {
    const quebra = readFileSync(csv, 'utf8').endsWith('\n') ? '' : '\r\n'
    appendFileSync(csv, quebra + novos.join('\r\n') + '\r\n')
  }
}

async function gerar(alunos) {
  // Salt novo por geração permite localizar a carta com uma só derivação.
  const salt = randomBytes(16)
  const cartas = {}
  for (const { arquivo, nome, ra, codigo } of alunos) {
    const texto = readFileSync(arquivo, 'utf8')
    if (!texto.trim()) continue
    const { id, chave } = await derivar(ra, salt)
    const iv = randomBytes(12)
    // Preferência de apresentação guardada dentro do conteúdo criptografado.
    const dados = Buffer.from(JSON.stringify({
      nome: ra === '232.002829' ? 'Hugo' : nome,
      texto,
      especial: ra === '026.067790'
    }))
    const cifra = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, dados)
    cartas[id] = { iv: iv.toString('base64'), dados: Buffer.from(cifra).toString('base64') }
  }
  const destino = 'docs/cartas.json'
  writeFileSync(destino + '.tmp', JSON.stringify({ salt: salt.toString('base64'), cartas }))
  renameSync(destino + '.tmp', destino)
  console.log('Cartas criptografadas:', Object.keys(cartas).length)
}

try {
  const alunos = await lerTurmas()
  carregarCodigos(alunos)
  if (preparar) {
    mkdirSync('cartas', { recursive: true })
    for (const { arquivo } of alunos) {
      if (!existsSync(arquivo)) writeFileSync(arquivo, '', { flag: 'wx' })
    }
    console.log('Cartas e códigos preparados.')
  } else {
    await gerar(alunos)
  }
} catch (erro) {
  console.error(erro.message)
  process.exitCode = 1
}
