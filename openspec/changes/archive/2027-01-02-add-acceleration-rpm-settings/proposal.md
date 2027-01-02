# Proposal

## Why

Aceleração rápida e controle de rotação só podem ser ajustados no software Windows da MasterInjection.
Os campos já foram localizados no CSV do mapa (`.claude/skills/master-injection/mapa-csv.md`), então o
app pode editá-los junto com as tabelas, sem o risco de apagar os outros parâmetros que dividem as
mesmas linhas.

## What Changes

- Duas abas novas em Mapas, **Ac. Rápida** e **Rotação**, com os nomes e as unidades do software
  oficial (`‰/s`, `us x dTPS`, `us`, `%`, `RPM`, `°C`), gráficos das rampas e da rotação na lenta.
- Referências ECU e arquivo, edição com desfazer e "Copiar referência" para esses campos.
- Importar, exportar, ler da ECU, gravar na ECU e "tudo" da aba Geral passam a incluir os dois grupos.
- Gravar na ECU **sempre lê a linha antes**, troca só os campos mapeados, confere o eco e relê. Com
  linha incompleta ou campo inválido, nada é gravado.
- Erro de validação marcado no próprio campo passa a ser regra do projeto (exceção aos toasts).
- O simulador responde `#X01`, `#X02` e `#X05`.

Fora do escopo: "rpm kick <" (não é salvo no CSV e não se sabe que comando o envia), os outros ajustes
de marcha lenta (`#T01`, `#T04`) e os demais campos de `#X02` e `#X05`.

## Capabilities

### New Capabilities
- `map-settings`: ajustes soltos do mapa (linhas `#X`): campos, edição, referências, validação.
- `mapa-aceleracao`: aba Ac. Rápida.
- `mapa-rotacao`: aba Rotação.

### Modified Capabilities
- `ecu-map-write`: linhas de ajustes são lidas antes de gravar; as tabelas continuam sem leitura.
- `ecu-map-read`: ler os ajustes por aba e no "Ler tudo".
- `map-reference`: "Copiar tudo para edição" inclui os ajustes.
- `map-import-export`: ler e exportar os campos de ajustes.
- `mapa-arquivo`: abas, importação e ações sobre o mapa inteiro.
- `navigation-guards`: rotas e pré-requisito das abas novas.
- `session-persistence`: ajustes sobrevivem ao reload.
- `design-system`: erro de campo autorizado em qualquer tela.

## Impact

- `frontend/src`: `types/map.ts`, `parsers/mapParser.ts`, `utils/mapExporter.ts`, `utils/mapImport.ts`,
  `utils/mapReference.ts`, `store/mapStore.ts`, `store/ecuReadStore.ts`, `store/ecuWriteStore.ts`,
  `store/liveStore.ts`, `live/master/`, `live/simulator/`, `persistence/`, `features/mapa/`,
  `App.tsx`, `pages/MapaPage.tsx`.
- `CLAUDE.md` (índice de specs e regra dos avisos).
- Sem dependência nova. A gravação só será verificada no simulador: não há ECU para teste.
