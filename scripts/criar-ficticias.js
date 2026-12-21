import ExcelJS from 'exceljs'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'

const livro = new ExcelJS.Workbook()
await livro.xlsx.readFile('Lista_de_Nomes_da_turma.xlsx')
mkdirSync('cartas', { recursive: true })
for (const turma of ['Vespertino', 'Matutino']) {
  livro.getWorksheet(turma).eachRow((linha) => {
    const ra = linha.getCell(1).text.trim()
    const nome = linha.getCell(2).text.trim()
    const caminho = `cartas/${ra} - ${nome}.txt`
    const primeiroNome = nome.split(/\s+/)[0]
    const texto = `Querido(a) ${primeiroNome},\n\nFoi muito especial acompanhar sua caminhada no curso. Sua dedicação, suas perguntas e tudo o que você aprendeu fazem parte de uma história que merece ser celebrada.\n\nContinue acreditando no seu potencial e levando sua curiosidade para os próximos desafios. Que esta nova etapa traga boas oportunidades, pessoas especiais e muitas conquistas.\n\nCom carinho,\nSeu professor`
    if (!existsSync(caminho)) writeFileSync(caminho, texto, { flag: 'wx' })
  })
}
