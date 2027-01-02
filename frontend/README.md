# Frontend — Master Injection Online Tools

App React (PWA) para a ECU MasterInjection: edita o mapa, analisa datalogs, corrige o VE e, no carro,
mostra a ECU ao vivo, grava datalogs e lê e grava o mapa. O que cada tela faz está no
[README da raiz](../README.md).

100% client-side: não há backend nem variável de ambiente para apontar a um servidor.

## Stack

- **React 18** · TypeScript · Vite
- **React Router v7** (hash router)
- **Tailwind CSS** — tokens em `tailwind.config.ts`
- **Zustand** — estado
- **IndexedDB** (`idb`) + `localStorage` — persistência
- **ECharts** (e `echarts-gl`) — gráficos 2D e 3D
- **vite-plugin-pwa** — instalação e uso offline
- **Vitest** — testes

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # testes (uma execução)
npm run build      # checagem de tipos + dist/
npm run preview    # serve o dist/
```

O service worker só é gerado no `build`.

## Estrutura

```
src/
├── App.tsx        Rotas
├── api/           Hash dos logs (para não importar o mesmo duas vezes)
├── components/    shell/ (navegação e barra de título), ui/ (design system), tabelas e gráficos
├── features/      mapa/ · datalog/ · live/ · recordings/ · settings/
├── pages/         Uma por tela
├── live/          Conexão com a ECU, sem React: ponte ESP32, serial, protocolo Master,
│                  painéis, alarmes, gravação e simulador
├── parsers/       CSV de mapa e de datalog
├── signals/       Registro dos sinais (lidos e calculados)
├── persistence/   IndexedDB, localStorage, migrações e restauração da sessão
├── store/         Stores do Zustand
├── utils/         Lógica pura (filtro, correção, edição de tabela, gráficos…)
├── hooks/
├── pwa/           Aviso de versão nova
└── types/
```

## Rotas

Com hash router as rotas ficam depois do `#` (`https://host/#/datalog/charts`), então o app funciona
em hospedagem estática (S3 + CloudFront) sem fallback para `index.html`.

| Rota | Tela |
|------|------|
| `/` | Início |
| `/telemetria` | Telemetria |
| `/telemetria/paineis` (`/gerenciar`, `/editar/:id`) | Painéis, lista e editor |
| `/telemetria/gravacoes` | Gravações |
| `/telemetria/alarmes` (`/editar/:id`) | Alarmes |
| `/datalog/logs` · `data` · `dashboard` · `charts` · `xy` · `dyno` | Datalog |
| `/mapa/arquivo` | Mapa › Geral |
| `/mapa/ve` (`/clt`, `/iat`, `/partida`, `/tempo-morto`) | Combustível |
| `/mapa/ignition` (`/clt`, `/iat`, `/dwell`) | Ignição |
| `/mapa/lambda` | Lambda |
| `/mapa/boost` (`/rotacao`, `/overboost`, `/controle`) | Boost |
| `/mapa/acelerador` | Acelerador |
| `/mapa/motor` | Ajustes do motor |
| `/ecu` | ECU |
| `/settings` (`/showcase`) | Ajustes |

O Mapa não tem pré-requisito. As abas do Datalog, menos Logs, exigem um log ativo.

## Persistência

- **IndexedDB** (`miot-db`): mapa, logs, runs de correção e gravações
- **localStorage** (chaves `miot:*`): filtro, layout, constantes, painéis, alarmes e outras preferências

A sessão é restaurada ao abrir o app, sem chamada de rede.

## Docker

O `Dockerfile` compila o app e o serve com nginx. Na raiz do repositório:

```bash
docker compose up --build
```

## Mais detalhes

- [`CLAUDE.md`](CLAUDE.md) — convenções, stores, invariantes e armadilhas dos gráficos
- [`openspec/specs/`](../openspec/specs/) — comportamento de cada área (`openspec list --specs`)
