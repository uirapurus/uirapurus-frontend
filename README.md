# Uirapurus — Do Pix à cota em 60 segundos

Front-end do app **Uirapurus** (Hacklab Glina 2026 · Desafio 8). Protótipo navegável de todas as telas do Figma **Uirapurus - Fluxo de telas** (página *Protótipo · Telas*): cores, tipografia, espaçamentos, ícones e textos vêm de lá.

> Ambiente de demonstração: dados fictícios, nenhuma cobrança real.

## Por que é leve

- **Zero framework** — HTML + CSS + JavaScript puro (ES modules). A única dependência é o [Vite](https://vite.dev), só em desenvolvimento.
- **~35 KB de JS + ~14 KB de CSS** (gzip) no build de produção, para 32 telas.
- Ícones exportados do Figma em SVG (`public/figma/`), fonte Inter auto-hospedada (subconjunto latino), imagens em WebP.
- Roteamento por hash (`#/inicio`, `#/pix`…) — funciona em qualquer hospedagem estática.
- Estado da demo salvo no `localStorage` (recarregar não perde nada). Menu → Excluir conta reinicia a demo.

## Rodando

```bash
npm install
npm run dev       # desenvolvimento (abre na rede local, dá pra testar no celular)
npm run build     # gera a pasta dist/
npm run preview   # serve o build de produção
```

Requer Node 18+. No computador o app aparece numa moldura de celular 390×844 (barra de status e indicador de início, como no Figma); no celular, ocupa a tela inteira.

## Telas

| Figma | Tela | Rota |
|---|---|---|
| 01 | Boas-vindas | `#/` |
| 01.1 | Cadastro | `#/cadastro` |
| 02 | Código do e-mail | `#/codigo` |
| 03 | Início | `#/inicio` |
| 04 | Investir — escolher fundo | `#/investir` |
| 05 | Quanto investir | `#/valor` |
| 06 | Forma de pagamento | `#/pagamento` |
| 07 / 09 | Resumo do pedido + folha Apple Pay / Google Wallet | `#/resumo` |
| 08 | Pagar com Pix | `#/pix` |
| 10 | Processando | `#/processando` |
| 11 | Comprovante | `#/comprovante` |
| E1 | Erro: Pix expirou | `#/pix-expirou` |
| E2 | Erro: pagamento recusado (toque no cartão da folha 09) | `#/pagamento-recusado` |
| E3 | Atraso na rede (toque em "Tempo até aqui" no 10 ou `#/processando?lento=1`) | `#/atraso` |
| 12 | Minhas cotas | `#/cotas` |
| 12.1 | Saldo por moeda | `#/moeda` |
| 12.2 | Meu fundo | `#/fundo?id=global` |
| 12.3 | Quanto resgatar | `#/resgatar?id=global` |
| 13 | Resgate: autorização | `#/autorizar` |
| 14 | Comprovante de resgate | `#/resgate-concluido` |
| 15 | Simular | `#/simular` |
| 15.1 | Simular — escolher fundo | `#/simular/nova` |
| 15.2 | Simular — resultado | `#/simular/resultado` |
| 16 | Menu | `#/menu` |
| 16.1 | Atualizar cadastro | `#/dados` |
| 16.2 | Acessibilidade | `#/acessibilidade` |
| 16.3 | Excluir conta | `#/excluir` |
| 17 | Alterar e-mail | `#/email` |
| 18 | Nova meta | `#/meta` |
| 20 | Extrato | `#/extrato` |
| 21 | Comprovantes | `#/comprovantes` |

O cronômetro começa quando a pessoa escolhe o fundo e para quando as cotas são registradas — o comprovante mostra "Feito em X s".

## Estrutura

```
index.html
public/            fonte, ícones do Figma (figma/), ícones do app, manifest
src/
  main.js          roteador (hash), transições entre telas, navegação delegada
  state.js         fundos, pedido, carteira, simulações, resgates, metas (localStorage)
  format.js        moeda, datas, cotas
  ui.js            componentes (cabeçalho, ilha de abas, avisos, Lina…) e helpers de animação
  styles.css       tokens da marca, componentes e sistema de animação
  css/             estilos por grupo de telas (entrada, compra, cotas, simular, conta)
  screens/         telas (render + mount)
```

Cada tela exporta `render(state)` (HTML) e, se precisar, `mount(root, state)` (eventos; retorna limpeza).

## Animações

Todas em CSS, desligadas com "reduzir movimento" (sistema ou Menu → Acessibilidade): telas deslizam conforme se avança/volta, listas entram em cascata, números contam, o check se desenha, folhas sobem/descem, o fundo da aba ativa desliza na ilha e o botão Investir tem brilho laranja.

## Marca

Floresta `#0E2A23`, Canto `#F26B21`, Âmbar `#FFB547`, Pôr-do-sol `#FF8A3D`, Névoa `#F6F3EC`, Orvalho `#3DDC97`, Grafite `#1B1F1D`, Neblina `#D9D4C7`. Tipografia: Inter.

## Publicação

O workflow `.github/workflows/deploy.yml` publica no GitHub Pages a cada push na `main`. Para ativar (uma vez, admin do repositório): **Settings → Pages → Source: GitHub Actions**.
