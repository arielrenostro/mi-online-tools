# Design

## Context

Ver `proposal.md`. Hoje o `RootLayout` monta `TopBar`, `LiveStatusBar` e o conteúdo, e mantém o
`DatalogPage` montado fora do `<Outlet/>` para não reconstruir os gráficos. A seção "Ao vivo"
(`LivePage`) mistura leitura e conexão. As cores são classes padrão do Tailwind espalhadas pelas
telas, sem tokens. O app é uma PWA com rotas no fragmento da URL, usada em HTTPS e offline.

## Goals / Non-Goals

**Goals:**
- Uma estrutura que receba leitura/gravação de mapa na ECU sem nova reforma de navegação.
- Reaproveitar stores, `live/` e telas atuais; mexer só em layout, rotas e cores.

**Non-Goals:**
- Qualquer escrita nova na ECU.
- Melhorar o layout interno de Mapa, Datalog e Configurações no celular.
- Tema claro.

## Decisions

**Fontes convivem, sem modos.** Arquivo e ECU não são estados da aplicação; a conexão é global.
Alternativa descartada: escolher "arquivo" ou "ECU" na entrada, o que obrigaria a trocar de modo para
analisar um log com o motor ligado.

**ECU é um destino, Mapas é outro.** No Android os mapas ficam dentro de ECU porque só existem com a
ECU; aqui também abrem de arquivo. Alternativas: painel aberto por um botão no topo (apertado quando
a ECU ganhar funções) e quatro destinos como no Android (mapa de arquivo escondido em "ECU").

**URLs existentes continuam.** `/mapa`, `/datalog` e `/settings` não mudam, para não mexer nas telas
nem em favoritos; `/datalog` apenas passa a contar como Telemetria. Só `/live` muda, com
redirecionamento. O rótulo "Ajustes" é o curto de "Configurações" para caber cinco itens em 360 px.

**Shell único.** Um `AppShell` substitui o miolo do `RootLayout`: barra de título, conteúdo e barra
ou trilho, escolhidos por media query (`orientation: portrait` e largura < 600 px → barra). O
`DatalogPage` continua montado no shell, fora do `<Outlet/>`. A barra de título recebe título, voltar
e ações da rota; o cabeçalho interno do Datalog (abas, filtro, gerar correção) e a TimeRail ficam
como estão.

**"Última tela" no `uiStore`.** Um campo `telemetryScreen`, ao lado de `mapaTab` e `datalogTab`.
Não se emula pilha de navegação por destino: o voltar do navegador segue o histórico normal e o
"voltar" da barra de título vai para a tela pai.

**Tela cheia.** Um estado do shell esconde a navegação e o título; `requestFullscreen` é tentado e a
falta de suporte é ignorada. Entrar empilha uma entrada no histórico para o voltar do sistema sair.
Sair da tela cheia do navegador (gesto ou Esc) também sai do modo. Sem travar a orientação.
Alternativa descartada: rota própria para a tela cheia, que sobreviveria a um reload e deixaria o
usuário sem navegação.

**Conexão sem overlay.** O `ConnectingOverlay` existe para bloquear uma página de leitura. Numa tela
só de conexão o mesmo estado vai inline. A barra global de status sai pelo mesmo motivo de espaço:
indicador no item ECU, detalhes na tela ECU, aviso em texto nos Painéis.

**Tokens no tema do Tailwind, sem biblioteca.** Cores e raios entram em `theme.extend`; componentes em `components/ui/`. Alternativa descartada: biblioteca de componentes,
peso e dependência para poucas peças.

**Recoloração de Mapa e Datalog em duas partes.** Os cinzas mudam só redefinindo a paleta `gray` no
tema. O destaque não: `bg-blue-600 text-white` viraria texto branco sobre âmbar, ilegível. Por isso
as classes `blue-*` de interação são trocadas pelos tokens de destaque, sem mudar layout. Cores que
carregam dado (gráficos ECharts, mapas de calor, séries) e a seleção e o cursor das tabelas de calor
ficam como estão: âmbar ali se confundiria com o amarelo do próprio mapa.

**Ícones.** SVG inline, como hoje.

## Risks / Trade-offs

- [O `DatalogPage` mantido montado se perder no shell novo] → tarefa de verificação explícita.
- [Barra de título, abas do Datalog e TimeRail deixam pouca altura no celular deitado] → título
  compacto (44 px) e trilho lateral; o redesenho do Datalog é a mudança seguinte a tratar disso.
- [Âmbar perto do laranja de atenção] → âmbar nunca colore valor; atenção sempre com texto ou ícone.
- [Recolorir mexe em muitas classes] → troca mecânica, conferida tela a tela.
- [Tela cheia varia entre navegadores] → o modo funciona só com CSS; conferir em Android e iPhone.
- [Sem o nome da conexão nas outras telas] → o indicador cobre o estado; detalhes a um toque.

## Migration Plan

Deploy normal (estático, service worker atualiza sozinho). Favoritos em `#/live` redirecionam. O
campo novo do `uiStore` tem padrão, sem migração. Rollback: reverter o commit.
