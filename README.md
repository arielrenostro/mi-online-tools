# Master Injection Online Tools

> Ferramenta web de auto-tuning para mapas de combustível da ECU **MasterInjection**.  
> Importa mapa + datalogs → analisa desvios de lambda → sugere correções precisas no mapa VE.  
> No carro, mostra a ECU ao vivo no celular.

## O que faz

- **Importação client-side** — lê CSV MasterInjection (`#I20`/`#I21`/`#F01`–`#F16`) e datalogs direto no browser, sem upload a nenhum servidor
- **Correção de VE guiada por datalog** — filtros configuráveis (aba Logs) recortam os pontos válidos ao vivo; "Gerar fator de correção" roda a atribuição bilinear (4 células, como a própria ECU lê a tabela) + agregação por célula inteiramente no navegador
- **Edição manual** — tabela interativa com atalhos Excel (range, F2 inline, Ctrl+C/V/Z/Y)
- **Heatmap de correção** — fator direto/ponderado, cor por amostras ou por valor, proveniência (quais logs/filtros geraram o resultado), aviso de desatualizado
- **Multi-log** — carregamento e combinação de vários datalogs com toggle individual
- **Exportação** — download do mapa corrigido em CSV original da ECU
- **Persistência** — mapa, logs, filtros e último snapshot de correção restaurados automaticamente, sem servidor

## ECU e Painéis

Acompanha a Master em tempo real, no celular ou no notebook dentro do veículo. Um ESP32 (projeto [`mi-wifi-bridge`](https://github.com/arielrenostro/mi-wifi-bridge)) faz a ponte entre o Bluetooth da ECU e o app:

```
Master  <-- Bluetooth SPP -->  ESP32  <-- WiFi / wss -->  app (PWA)
```

No Chrome do computador (117+) ou do Android (138+) dá para dispensar o ESP32: escolha "Serial" na tela ECU, pareie a Master no sistema e o app fala com ela direto.

- **ECU** — busca e pareamento da Master, reconexão automática, indicador de estado na navegação e tela do aparelho ligada
- **Painéis** — instrumentos (valor, gauge, barra, gráfico e indicador) em três painéis, trocados deslizando o dedo, com mínimo e máximo e tela cheia
- **Sinais** — todos os sinais, com as mesmas conversões e cálculos do Datalog
- **Fase do motor** — mostra e inverte a fase, com confirmação; não grava na memória da ECU, então ao desligá-la a fase anterior volta. É a única escrita que o app faz na ECU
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

1. **Importar mapa** → selecione CSV da MasterInjection
2. **Datalogs** → arraste ou selecione CSVs de log
3. **Filtros** (aba Logs) → ajuste CLT/Lambda/Loop/delta TPS conforme necessário; Dashboard/Gráficos/Dados já refletem o recorte ao vivo
4. **Gerar fator de correção** → roda a atribuição bilinear + agregação e mostra o heatmap na aba VE
5. **Ajustar** → edite células manualmente se necessário
6. **Aplicar correções** → multiplica o mapa editável pelos fatores gerados
7. **Exportar** → baixe CSV pronto para a ECU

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
├── docker-compose.yml
└── README.md
```
