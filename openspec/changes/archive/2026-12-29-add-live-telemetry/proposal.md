# Proposal

## Why

O E1 conecta o app à Master, mas só conta bytes. O E2 (`specs/live-roadmap.md`) transforma esses
bytes em sinais e os mostra ao vivo, com as mesmas definições que o datalog já usa.

## What Changes

- Com a ponte conectada, o app envia `#D50` e, ao receber a resposta, `#D01`.
- Cada quadro `#D01` ou `#D02` atualiza a tela sozinho, sem esperar o par. Um quadro com campo
  inválido é descartado inteiro.
- Lista "Sinais" na seção "Ao vivo" (nome e valor), com os sinais, a ordem, o formato e os cálculos
  (inclusive Potência e Torque) que o módulo Datalog já usa.
- Barra de status no topo de todas as seções enquanto a conexão "Ao vivo" estiver ativa. Os últimos
  valores continuam na tela quando os dados param.
- "Desconectar" e "Esquecer" enviam `#D00` antes do comando para a ponte.
- O card "Como conectar" passa a aparecer só sem conexão com a ponte.
- O card "Conectado" sai da seção: nome do aparelho e dados recebidos passam para a barra.
- "Desconectar" e "Esquecer" pedem confirmação.
- A tela "conectando" deixa de cobrir a seção quando já há valores para mostrar.
- Novos sinais `Load` e `Knock` no registro comum: aparecem também no Datalog, e logs já salvos são
  relidos.

Fora do escopo: parear `#D01` com `#D02` e gravar (E5), gráficos e histórico (E4), alarmes (E7),
qualquer leitura ou escrita de mapa.

## Capabilities

### New Capabilities
- `live-telemetry`: conversa com a Master, leitura dos quadros, lista de sinais ao vivo e barra de
  status.

### Modified Capabilities
- `live-connection`: quando a tela "conectando" cobre a seção e quando o card de ajuda aparece.
- `datalog-import`: sinais `Load` e `Knock` e sua posição na ordem das listas.
- `session-persistence`: logs salvos sem esses sinais são reconstruídos.

## Impact

- `frontend/src/live/` (novo código da Master), `store/`, `pages/LivePage.tsx`,
  `pages/RootLayout.tsx`, `features/live/`.
- `signals/signalRegistry.ts` e `parsers/datalogParser.ts` (`PARSER_VERSION` sobe).
- `specs/master/datalog.md`, `specs/live-roadmap.md`, `CLAUDE.md` (índice de specs).
- Sem dependências novas e sem mudança no firmware.
