# Cartas Ford Enter

Cada aluno abre uma carta com o próprio R.A. e um código individual. O site é estático. Você usa o Node.js apenas no seu computador para preparar os arquivos, gerar a publicação e testar.

## 1. Instalar

1. Instale o [Node.js LTS](https://nodejs.org/) versão 22 ou superior e o [Git](https://git-scm.com/downloads).
2. Abra a pasta do projeto no VS Code e escolha **Terminal → Novo Terminal**. O arquivo `package.json` precisa estar nessa pasta.
3. Execute `npm ci` para instalar as dependências locais. Se o PowerShell bloquear o npm, use `npm.cmd` no lugar de `npm` em todos os comandos.

## 2. Preparar

Coloque `Lista_de_Nomes_da_turma.xlsx` junto de `package.json`. As abas Vespertino e Matutino devem ter 23 e 17 alunos respectivamente. Desde a primeira linha, use a coluna A para o R.A. como texto no formato `000.000000` e a B para o nome.

Execute `npm run preparar`. Confira as quantidades no terminal. O programa cria os arquivos vazios em `cartas/` e registra os códigos em `codigos.csv`. Você pode repetir o comando. Os arquivos existentes e os códigos anteriores são preservados.

**Guarde uma cópia privada da planilha, das cartas e do CSV.** Abra o CSV com o Bloco de Notas para consultar cada código. Se usar o Excel, importe com separador ponto e vírgula e colunas de texto. Evite salvar por cima do original para manter os zeros e a formatação. Se perder o CSV, restaure o backup.

## 3. Escrever

Abra o arquivo `R.A. - Nome.txt` de cada destinatário no VS Code. Escreva a carta, separe os parágrafos com linhas em branco e salve em UTF-8. Mantenha os nomes dos arquivos. Cartas vazias ou com apenas espaços e quebras de linha ficam fora do site.

## 4. Gerar

Execute `npm run gerar` sempre que alterar uma carta. Confira a quantidade de cartas criptografadas. Se aparecer zero, o site abre, mas ninguém consegue entrar. Se ocorrer um erro, corrija e execute de novo antes de publicar.

O gerador recria `docs/cartas.json`. Cada geração usa um salt aleatório de 16 bytes compartilhado pelo conjunto. Para cada par de R.A. e código, [PBKDF2](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveBits) com SHA-256 e 600.000 iterações deriva 512 bits. Os primeiros 256 identificam a entrada e os demais formam a chave. Nome e texto são cifrados juntos com [AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams) e um vetor aleatório de 12 bytes por carta. O navegador baixa o conjunto e faz a abertura localmente.

## 5. Testar no computador

Execute `npm start`. Se a janela não abrir, copie o endereço exibido no terminal para o navegador. Abrir o HTML por duplo clique pode impedir o carregamento dos dados.

1. Use o R.A. e o código de uma carta preenchida. O R.A. aceita a omissão do ponto e dos zeros iniciais. O código aceita letras maiúsculas e minúsculas.
2. Confira o nome no envelope, toque nele e confira os parágrafos.
3. Clique em **Sair**. Teste um código errado e confira a mensagem “R.A. ou código incorretos”.
4. Para encerrar o servidor local, pressione Ctrl+C no terminal.

## 6. Publicar no GitHub Pages

Crie um repositório público vazio no GitHub, sem adicionar README ou licença. Copie a URL HTTPS do repositório. Na pasta do projeto, execute uma linha por vez, substituindo a URL de exemplo.

```sh
git init -b main
git add .gitignore README.md package.json package-lock.json scripts docs
git status
```

Confira os arquivos listados antes de continuar. A planilha, `cartas/`, `codigos.csv` e `node_modules/` devem ficar de fora. Nunca envie esses arquivos pelo botão de upload do GitHub. Mantenha em `docs/` apenas os arquivos públicos do site.

```sh
git commit -m "Publicar Cartas Ford Enter"
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

No repositório, abra **Settings → Pages**. Em **Build and deployment**, escolha **Deploy from a branch**, selecione **main** e **/docs** e clique em **Save**. Aguarde a publicação e abra o link HTTPS indicado pelo GitHub. Consulte o [guia do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Teste o link e envie a cada aluno apenas seu próprio código em particular. Quem tiver o R.A. e o código poderá abrir a carta. Como os dados cifrados são públicos, é possível tentar combinações offline. O site não limita tentativas. Remover uma carta de uma nova publicação não apaga versões anteriores do histórico nem cópias já baixadas.

## Atualizar depois da publicação

Após editar e salvar as cartas, execute `npm run gerar` e teste com `npm start`. Encerre com Ctrl+C e publique a atualização.

```sh
git add docs/cartas.json
git commit -m "Atualizar cartas criptografadas"
git push
```
