import { createServer } from 'node:http'
import { readFile } from 'node:fs'
import { execFile } from 'node:child_process'

// Só estes arquivos públicos podem ser acessados pelo navegador.
const tipos = new Map([
  ['/', 'text/html'], ['/index.html', 'text/html'], ['/estilo.css', 'text/css'],
  ['/app.js', 'text/javascript'], ['/cripto.js', 'text/javascript'],
  ['/cartas.json', 'application/json'], ['/paisagem.svg', 'image/svg+xml']
])
const servidor = createServer((req, res) => {
  const caminho = req.url.split('?')[0]
  if (!tipos.has(caminho)) return res.writeHead(404).end()
  readFile('docs' + (caminho === '/' ? '/index.html' : caminho), (erro, dados) => {
    if (erro) return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': tipos.get(caminho) + '; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(dados)
  })
})
servidor.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + servidor.address().port
  console.log('Abra', url, '• Ctrl+C para encerrar')
  const abrir = { win32: 'explorer.exe', darwin: 'open' }[process.platform] || 'xdg-open'
  if (!process.env.SEM_NAVEGADOR) execFile(abrir, [url], () => {})
})
