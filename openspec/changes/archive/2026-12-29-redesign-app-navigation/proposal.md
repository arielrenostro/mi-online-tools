# Proposal

## Why

O app deixou de ser só uma ferramenta de arquivos: ele conecta na ECU pela ponte WiFi e é usado no
celular, dentro do veículo. A navegação atual (links numa barra de topo, conexão escondida na seção
"Ao vivo", sem tela cheia) não comporta isso nem a leitura e gravação de mapa na ECU que virão. A
estrutura passa a seguir a do `mi-dashboard-android`, com arquivo e ECU convivendo, sem "modos".

## What Changes

- **BREAKING** A barra de topo com links dá lugar a cinco destinos, nesta ordem: Início, Telemetria,
  Mapas, ECU e Ajustes. Barra inferior no celular em pé; trilho lateral no celular deitado e no
  desktop. Cada tela tem uma barra de título própria, com "voltar" nas telas internas.
- **Início** substitui a Home: estado da conexão, mapa e logs carregados e atalhos para as áreas.
- **Telemetria** é uma tela com cards para **Painéis** (o atual "Ao vivo") e **Datalog**.
- **ECU** passa a concentrar a conexão: ajuda, busca, pareamento, desconectar/esquecer, simulador,
  detalhes do tráfego e fase do motor. Arquivo e ECU são origens independentes; a conexão é global
  e nunca é pré-requisito para abrir uma tela.
- **Painéis** fica só com o painel e a lista de sinais, e ganha tela cheia.
- **BREAKING** A barra de status global sai; o estado da conexão aparece no item "ECU" da navegação.
- A tela "conectando" que bloqueava a seção "Ao vivo" vira um estado dentro da tela ECU.
- A rota `/live` passa a redirecionar para Painéis.
- **Design system** com os tokens do app Android (escuro, destaque âmbar) e componentes base. As
  telas de Mapa e Datalog recebem as novas cores sem mudança de layout ou comportamento.

### Fora do escopo

Ler ou gravar mapa na ECU, gravar na flash, alterações pendentes, gravação de datalog a partir dos
Painéis, painéis configuráveis, alarmes e o redesenho interno das telas de Mapa e Datalog.

## Capabilities

### New Capabilities
- `app-shell`: destinos de navegação, barra inferior/trilho, barra de título, tela Telemetria,
  indicador de conexão e modo de tela cheia da estrutura.
- `design-system`: tokens de cor, espaçamento, cantos e tipografia, e os componentes base.

### Modified Capabilities
- `home`: a Home vira a tela Início.
- `navigation-guards`: rotas novas, redirecionamentos e fim da barra de topo.
- `live-connection`: a conexão passa a viver na tela ECU e abre também por Painéis.
- `live-telemetry`: lista de sinais nos Painéis; a barra de status global sai.
- `live-panel`: painel nos Painéis e em tela cheia.
- `live-phase`: a fase do motor passa para a tela ECU.
- `app-settings`: o destino se chama "Ajustes" na navegação.
- `correction-runs`: o aviso de run novo passa para o destino "Mapas".
- `datalog-import`: remove o controle de logs da barra de topo, descrito na spec mas inexistente.
- `session-persistence`: lembra a última tela de Telemetria.
- `pwa`: cores do manifesto conforme os novos tokens.

## Impact

- `frontend/src/App.tsx`, `pages/`, `components/TopBar.tsx` (removido), `features/live/`, novo
  `components/ui/`, `tailwind.config.ts`, `vite.config.ts` (cores do manifesto).
- Telas de Mapa e Datalog: só troca de classes de cor.
- Sem dependência nova, sem mudança de formato de dados persistidos além de uma preferência.
- Índice de specs do `CLAUDE.md` e `README.md`.
