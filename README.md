# Uirapurus — Do Pix à cota em 60 segundos

Front-end do app **Uirapurus** (Hacklab Glina 2026 · Desafio 8). Protótipo navegável do fluxo principal de investimento: do Pix à cota do fundo em menos de 1 minuto.

As telas seguem o arquivo do Figma **Uirapurus - Fluxo de telas** (página *Protótipo · Telas* e página *Componentes*): cores, tipografia, espaçamentos, ícones e textos vêm de lá. Os ícones exportados do Figma ficam em `public/figma/`.

> Ambiente de demonstração: dados fictícios, nenhuma cobrança real.

## Por que é leve

- **Zero framework** — HTML + CSS + JavaScript puro (ES modules). A única dependência é o [Vite](https://vite.dev), só em desenvolvimento.
- **~14 KB de JS + ~6 KB de CSS** (gzip) no build de produção.
- Ícones em SVG inline (sem biblioteca de ícones), fonte Inter auto-hospedada (só o subconjunto latino, `font-display: swap`), imagens em WebP.
- Roteamento por hash (`#/inicio`, `#/pix`…) — funciona em qualquer hospedagem estática, sem configuração de servidor.
- Estado da demo salvo no `localStorage` (recarregar a página não perde o investimento).

## Rodando

```bash
npm install
npm run dev       # servidor de desenvolvimento (abre na rede local, dá pra testar no celular)
npm run build     # gera a pasta dist/
npm run preview   # serve o build de produção
```

Requer Node 18+.

## Telas implementadas (fluxo principal do wireflow)

| # | Tela | Rota |
|---|------|------|
| 01 | Boas-vindas | `#/` |
| 01.1 | Cadastro (com máscara e validação de CPF) | `#/cadastro` |
| 02 | Código do e-mail | `#/codigo` |
| 03 | Início (aba 1) | `#/inicio` |
| 04 | Investir — escolher fundo (aba 3) | `#/investir` |
| 05 | Quanto investir (teclado numérico) | `#/valor` |
| 06 | Forma de pagamento | `#/pagamento` |
| 07 | Resumo do pedido (+ 09 folha Apple Pay / Google Wallet simulada) | `#/resumo` |
| 08 | Pagar com Pix | `#/pix` |
| E1 | Erro: Pix expirou | `#/pix-expirou` |
| 10 | Processando | `#/processando` |
| 11 | Comprovante (com o tempo real do fluxo) | `#/comprovante` |
| 12 | Minhas cotas (aba 2) | `#/cotas` |

Simular, Menu e as demais telas aparecem como "em breve" e entram nas próximas entregas.

No computador, o app aparece dentro de uma moldura de celular 390×844 (com barra de status e indicador de início, como no Figma); no celular, ocupa a tela inteira.

O cronômetro começa quando a pessoa escolhe o fundo e para quando as cotas são registradas — o comprovante mostra "Feito em X s".

## Estrutura

```
index.html
public/            fonte, logo, ícones do app, manifest
src/
  main.js          roteador (hash) + navegação delegada
  state.js         dados dos fundos, pedido, carteira (localStorage)
  format.js        moeda, datas, cotas
  ui.js            ícones, cabeçalho, ilha de navegação, componentes
  styles.css       tokens da marca + todos os estilos
  screens/         uma tela por arquivo (render + mount)
```

Cada tela exporta `render(state)` (retorna HTML) e, se precisar de interação, `mount(root, state)` (liga eventos e retorna uma função de limpeza).

## Marca

Cores do Manual de Marca: Floresta `#0E2A23`, Canto `#F26B21`, Âmbar `#FFB547`, Sol `#FF8A3D`, Névoa `#F6F3EC`, Orvalho `#3DDC97`, Grafite `#1B1F1D`, Neblina `#D9D4C7`. Tipografia: Inter.

## Publicação

O workflow `.github/workflows/deploy.yml` publica no GitHub Pages a cada push na `main`. Para ativar (uma vez): **Settings → Pages → Source: GitHub Actions**.
