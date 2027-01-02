# Master Injection Online Tools

> Ferramenta web para acertar o mapa da ECU **MasterInjection**.  
> Importa mapa + datalogs → analisa desvios de lambda → sugere correções no mapa VE.  
> No carro, mostra a ECU ao vivo no celular, grava datalogs, lê e grava o mapa.

## O que faz

O app tem cinco áreas: **Início**, **Telemetria**, **Mapas**, **ECU** e **Ajustes**.

### Mapas

- **Abas** — Geral, Combustível, Ignição, Lambda, Boost, Acelerador e Ajustes do motor: tabelas 16×16, curvas de compensação e ajustes soltos
- **Edição** — atalhos de planilha (seleção de intervalo, edição em massa, copiar/colar, desfazer/refazer) e gráficos ao lado dos valores
- **Referências** — compara a edição com o mapa do arquivo ou com o lido da ECU, e copia da referência
- **Arquivo** — importa e exporta o CSV da MasterInjection; dá para escolher quais tabelas importar
- **ECU** — lê o mapa da ECU e grava a edição na RAM, conferindo o eco; salvar na memória é uma ação separada

### Datalog e correção de VE

- **Logs** — vários datalogs ao mesmo tempo, cada um ligado ou desligado
- **Análise** — abas Dados, Dashboard, Gráficos, XY e Dinamômetro (potência e torque estimados)
- **Filtro** — um só, para todas as abas; o mesmo recorte destaca os pontos e alimenta a correção
- **Correção** — "Gerar Correção" guarda uma run com os pontos válidos (até 10 no histórico); o Mapa VE faz a atribuição bilinear (4 células, como a ECU lê a tabela) e mostra os fatores direto e ponderado e o número de amostras
- **Sem servidor** — os arquivos são lidos no navegador, e mapa, logs, filtro e runs ficam salvos no aparelho

## ECU e Telemetria

Acompanha a Master em tempo real, no celular ou no notebook dentro do veículo. Um ESP32 (projeto [`mi-wifi-bridge`](https://github.com/arielrenostro/mi-wifi-bridge)) faz a ponte entre o Bluetooth da ECU e o app:

```
Master  <-- Bluetooth SPP -->  ESP32  <-- WiFi / wss -->  app (PWA)
```

No Chrome do computador (117+) ou do Android (138+) dá para dispensar o ESP32: escolha "Serial" na tela ECU, pareie a Master no sistema e o app fala com ela direto.

- **ECU** — busca e pareamento da Master, reconexão automática, indicador de estado na navegação e tela do aparelho ligada
- **Painéis** — instrumentos (valor, gauge, barra, gráfico e indicador), com painéis padrão e editor para criar os seus; deslize o dedo para trocar
- **Gravações** — grava o datalog ao vivo, manual ou automaticamente, em CSV compatível com o app Android; dá para abrir, compartilhar e apagar
- **Alarmes** — avisos na tela e com som sobre os sinais ao vivo
- **Fase do motor e malha lambda** — inverte a fase e abre ou fecha a malha, sem salvar na memória da ECU
- **Simulador** — reproduz um log gravado, para usar sem o carro e sem o ESP32 (PIN `1234`)

### Primeiro uso no carro

1. Abra o app com internet e instale-o no aparelho; depois disso ele funciona offline
2. Entre na rede WiFi `Master Injection WiFi Bridge`
3. Instale o certificado da ponte, uma vez só (a própria tela mostra o passo a passo para iPhone, Android e computador)
4. Na tela "ECU", busque a Master, conecte e faça o pareamento

## Stack

```
Frontend  → React 18 · TypeScript · Vite · Tailwind · Zustand · IndexedDB · PWA
Deploy    → Docker (nginx servindo o build estático) — opcional, é só um SPA
```

Sem backend — o app roda inteiramente no navegador. O ESP32 da tela "ECU" só repassa os bytes da ECU.

## Versões e deploy

A versão segue `X.Y.Z`. No Claude Code, `/release` faz o commit, pergunta se precisa de versão nova,
cria a tag e envia; o GitHub cria a release. Depois, `make deploy` publica. Todo deploy exige uma versão nova.

## Início rápido

### Com Docker

```bash
docker compose up --build
```

- Frontend: http://localhost

### Localmente

```bash
cd frontend && npm install && npm run dev
```

- Frontend: http://localhost:5173

## Usar

1. **Mapa** — em Mapas › Geral, importe o CSV da MasterInjection ou leia da ECU
2. **Datalogs** — em Telemetria › Datalog › Logs, arraste ou selecione os CSVs (ou abra uma gravação)
3. **Filtro** — no cabeçalho do Datalog, ajuste os critérios dos pontos válidos
4. **Gerar Correção** — no mesmo cabeçalho
5. **Aplicar** — em Mapas › Combustível › Mapa VE, escolha a run, confira os fatores e use "Aplicar correções no mapa"; ajuste células à mão se precisar
6. **Levar para a ECU** — "Gravar na ECU" (e salve na memória) ou exporte o CSV em Mapas › Geral

## Documentação

| Tipo | Localização |
|------|-----------|
| **Frontend** | [`frontend/README.md`](frontend/README.md) · [`frontend/CLAUDE.md`](frontend/CLAUDE.md) |
| **Specs** | [`specs/`](specs/) · [`openspec/specs/`](openspec/specs/) · [`CLAUDE.md`](CLAUDE.md) |

## Estrutura

```
├── frontend/         App React — mapa, datalogs, correção, telemetria ao vivo, UI (tudo client-side)
├── specs/            Specs de formato/arquitetura fora do OpenSpec
├── openspec/         Specs de comportamento do frontend (capabilities)
├── tools/            Simulador de ECU para o software oficial e trava de deploy
├── Makefile          Deploy (S3 + CloudFront)
├── docker-compose.yml
└── README.md
```
