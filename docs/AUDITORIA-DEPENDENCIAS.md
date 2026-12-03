# Auditoria de vulnerabilidades de dependências

## Resumo

Auditoria executada em **03/12/2026** com `npm audit --json`, usando o `package.json` e a árvore de dependências instaladas naquele momento.

| Gravidade | Quantidade |
| --- | ---: |
| Crítica | 1 |
| Alta | 17 |
| Moderada | 3 |
| Baixa | 9 |
| **Total informado pelo npm** | **30** |

O relatório do npm agrupa os avisos por pacote vulnerável. Assim, os 30 itens abaixo são pacotes afetados, não necessariamente 30 falhas independentes: uma única falha em uma dependência pode aparecer em vários pacotes da cadeia. A maioria é transitiva e vem do `react-scripts@5.0.1` (Create React App), especialmente das ferramentas de build e desenvolvimento.

## Pacotes afetados

| # | Pacote | Gravidade | Faixa vulnerável indicada | Origem ou aviso associado |
| ---: | --- | --- | --- | --- |
| 1 | `@jest/core` | Baixa | `27.0.1–27.5.1` | Cadeia `jest-config` / `jest-runner` |
| 2 | `@svgr/plugin-svgo` | Alta | `<=5.5.0` | SVGO antigo; cadeia de build do CRA |
| 3 | `@svgr/webpack` | Alta | `4.0.0–5.5.0` | Depende de `@svgr/plugin-svgo` |
| 4 | `@tootallnate/once` | Baixa | `<2.0.1` | [GHSA-vpq2-c234-7xj6](https://github.com/advisories/GHSA-vpq2-c234-7xj6) |
| 5 | `bfj` | Alta | `7.1.0–9.1.2` | Cadeia `jsonpath` / `underscore` |
| 6 | `css-minimizer-webpack-plugin` | Moderada | `1.1.4–7.0.4` | Serialização vulnerável em `serialize-javascript` |
| 7 | `css-select` | Alta | `<=3.1.0` | Expressões regulares ineficientes em `nth-check` |
| 8 | `http-proxy-agent` | Baixa | `4.0.1` | Depende de `@tootallnate/once` |
| 9 | `jest` | Baixa | `27.0.1–27.5.1` | Cadeia de testes do CRA |
| 10 | `jest-cli` | Baixa | `27.0.1–27.5.1` | Cadeia de testes do CRA |
| 11 | `jest-config` | Baixa | `27.0.1–27.5.1` | Cadeia de testes do CRA |
| 12 | `jest-environment-jsdom` | Baixa | `27.0.1–27.5.1` | Cadeia `jsdom` |
| 13 | `jest-runner` | Baixa | `27.0.4–27.5.1` | Cadeia de testes do CRA |
| 14 | `jsdom` | Baixa | `16.6.0–17.0.0` | Cadeia `http-proxy-agent` |
| 15 | `jsonpath` | Alta | Todas as versões resolvidas | Depende de `underscore` vulnerável |
| 16 | `nth-check` | Alta | `<2.0.1` | [GHSA-rp65-9cf3-cjxr](https://github.com/advisories/GHSA-rp65-9cf3-cjxr) |
| 17 | `postcss` | Alta | `<=8.5.22` | [GHSA-7fh5-64p2-3v2j](https://github.com/advisories/GHSA-7fh5-64p2-3v2j), [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93), [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q), [GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp), [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849) |
| 18 | `react-scripts` | Alta | Dependência direta: `5.0.1` | Agrega problemas de SVGR, PostCSS, Jest, webpack-dev-server e Workbox |
| 19 | `resolve-url-loader` | Moderada | `3.0.0-alpha.1–4.0.0` (e faixa experimental indicada pelo npm) | Cadeia `postcss` |
| 20 | `rollup-plugin-terser` | Alta | `3.0.0` ou `>=4.0.4` | Depende de `serialize-javascript` |
| 21 | `serialize-javascript` | Alta | `<=7.1.2` | [GHSA-5c6j-r48x-rmvq](https://github.com/advisories/GHSA-5c6j-r48x-rmvq), [GHSA-qj8w-gfj5-8c6v](https://github.com/advisories/GHSA-qj8w-gfj5-8c6v), [GHSA-m5mm-p8h7-m29v](https://github.com/advisories/GHSA-m5mm-p8h7-m29v) |
| 22 | `sockjs` | Alta | `>=0.3.17` | Cadeia `uuid` / `websocket-driver` |
| 23 | `svgo` | Alta | `1.0.0–2.8.3` | [GHSA-2p49-hgcm-8545](https://github.com/advisories/GHSA-2p49-hgcm-8545), [GHSA-4vpr-x523-8j87](https://github.com/advisories/GHSA-4vpr-x523-8j87), [GHSA-w27v-7q3p-w38r](https://github.com/advisories/GHSA-w27v-7q3p-w38r) |
| 24 | `underscore` | Alta | `<=1.13.7` | Recursão sem limite; [GHSA-qpx9-hpmf-5gmw](https://github.com/advisories/GHSA-qpx9-hpmf-5gmw) |
| 25 | `uuid` | Moderada | `<11.1.1` | [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) |
| 26 | `webpack-dev-middleware` | Alta | `<7.4.6` | Path traversal; [GHSA-g84c-rxfj-3j2c](https://github.com/advisories/GHSA-g84c-rxfj-3j2c) |
| 27 | `webpack-dev-server` | Alta | `<=5.2.7` | Seis avisos de exposição de código, CSRF, DoS e interceptação de HMR; veja [GHSA-9jgg-88mc-972h](https://github.com/advisories/GHSA-9jgg-88mc-972h), [GHSA-4v9v-hfq4-rm2v](https://github.com/advisories/GHSA-4v9v-hfq4-rm2v), [GHSA-79cf-xcqc-c78w](https://github.com/advisories/GHSA-79cf-xcqc-c78w), [GHSA-mx8g-39q3-5c79](https://github.com/advisories/GHSA-mx8g-39q3-5c79), [GHSA-f5vj-f2hx-8m93](https://github.com/advisories/GHSA-f5vj-f2hx-8m93), [GHSA-m28w-2pqf-7qgj](https://github.com/advisories/GHSA-m28w-2pqf-7qgj) |
| 28 | `websocket-driver` | **Crítica** | `<=0.8.1` | DoS e corrupção de mensagens; inclui [GHSA-v36f-rjg3-3v46](https://github.com/advisories/GHSA-v36f-rjg3-3v46) e [GHSA-c4gv-fww2-jp3r](https://github.com/advisories/GHSA-c4gv-fww2-jp3r) |
| 29 | `workbox-build` | Alta | `5.0.0-alpha.0–7.0.0` | Cadeia `rollup-plugin-terser` / `serialize-javascript` |
| 30 | `workbox-webpack-plugin` | Alta | `5.0.0-alpha.0–7.0.0` | Depende de `workbox-build` |

As faixas são as reportadas pelo npm audit e indicam versões afetadas, não necessariamente a versão exata instalada. Para conferir a árvore instalada e os caminhos completos, execute `npm audit` e `npm ls <pacote>`.

## Plano de correção

### 1. Salvar um ponto de retorno e confirmar a linha de base

Antes de atualizar, crie uma branch ou cópia de segurança. Registre o estado atual dos testes e do build:

```powershell
npm test -- --watchAll=false --runInBand
npm run test:server
npm run build
npm audit
```

### 2. Aplicar somente atualizações compatíveis

Simule primeiro as atualizações sem alterar arquivos:

```powershell
npm audit fix --dry-run
```

Revise o que será atualizado. Se não houver mudanças incompatíveis inesperadas, aplique as correções sem `--force`:

```powershell
npm audit fix
```

O audit atual marca algumas dependências indiretas como corrigíveis sem uma mudança major. Rode novamente testes, build e `npm audit` depois disso. Não use `npm audit fix --force` como primeiro passo: ele pode trocar versões major e quebrar o projeto.

### 3. Substituir o Create React App

Os avisos de `@svgr`, `css-minimizer-webpack-plugin`, `postcss`, `resolve-url-loader`, `serialize-javascript`, `sockjs`, `svgo`, `webpack-dev-server`, `websocket-driver` e `workbox` chegam pela cadeia do `react-scripts@5.0.1`. Para esse grupo, o audit não oferece uma versão normal corrigida: informa `react-scripts@0.0.0` como correção major, que **não deve ser instalada**.

Planeje migrar o frontend para um toolchain mantido, por exemplo Vite, ou para outra alternativa mantida aprovada pelo projeto:

1. Faça a migração em uma branch separada e instale/configure o toolchain escolhido.
2. Migre os scripts de `start` e `build`, a configuração do HTML de entrada e as variáveis de ambiente do CRA.
3. Mova dependências exclusivas de build/teste para `devDependencies`; mantenha React, gráficos e bibliotecas usadas no navegador em `dependencies`.
4. Configure novamente os testes. O projeto usa Testing Library e Jest do CRA, então preserve os testes de interface e o comando de integração do servidor.
5. Confirme que o backend continua servindo `build` em produção e que o proxy `/api` funciona no desenvolvimento.
6. Remova `react-scripts` somente depois de os comandos novos e os testes passarem.

Esse passo é a correção estrutural para o grupo grande de avisos de build/dev-server. Como afeta o processo de compilação, não deve ser feito junto de atualizações indiscriminadas de dependências.

### 4. Tratar os avisos restantes por dependência

Para cada pacote ainda listado depois da migração, verifique quem o introduz e se há uma versão corrigida compatível:

```powershell
npm ls nome-do-pacote
npm view nome-do-pacote versions
```

Prefira atualizar a dependência direta que traz o pacote vulnerável. Use `overrides` apenas quando a versão corrigida for compatível com todos os consumidores e houver testes que cubram essa combinação; registre o motivo no `package.json`. Não force um override de major sem verificar a API e o build.

### 5. Reauditar e validar antes de publicar

```powershell
npm audit
npm test -- --watchAll=false --runInBand
npm run test:server
npm run build
```

Inspecione cada aviso remanescente, confirme o caminho com `npm ls <pacote>` e faça um smoke test do login, cadastro, logout e sessão persistida. Se o build e o backend forem implantados separadamente, audite também o conjunto de produção; `npm audit --omit=dev` só fica representativo depois que dependências de build e teste estiverem corretamente classificadas como desenvolvimento.

## Mitigação imediata

Enquanto o toolchain não for substituído, não exponha `react-scripts start`/`webpack-dev-server` à internet ou a redes não confiáveis. Use o servidor de desenvolvimento apenas localmente. Em produção, sirva o build estático e a API; isso reduz a exposição do servidor de desenvolvimento, mas **não remove** os pacotes vulneráveis da instalação nem corrige a cadeia de build.

## Como reproduzir o relatório

```powershell
npm audit
npm audit --json
```

O resultado pode mudar quando o registro npm publica novas versões ou avisos. Reexecute a auditoria antes de cada publicação e atualize este documento com a nova data e os resultados.