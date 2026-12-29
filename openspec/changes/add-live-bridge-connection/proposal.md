# Proposal

## Why

O app só analisa datalogs gravados em outro lugar. Para ler a Master dentro do carro, pelo iPhone ou
Android, ele precisa primeiro falar com a ponte ESP32 (`mi-wifi-bridge`). Esta é a entrega E1 de
`specs/live-roadmap.md`, base de todas as demais do módulo "Ao vivo".

## What Changes

- Nova seção "Ao vivo" (`#/live`), ao lado de Mapa e Datalog, sem pré-requisitos.
- Cliente do protocolo da ponte (ADR 0001 do `mi-wifi-bridge`): estados, busca, conexão,
  pareamento, desconexão, esquecer e erros.
- O WebSocket só é aberto ao entrar em "Ao vivo" e continua aberto ao trocar de seção.
- Camada de "Conectando…" bloqueia a seção até a ponte responder e durante conexões à Master.
- Card de ajuda sempre visível na seção: rede WiFi "Master Injection WiFi Bridge" e instalação do
  certificado, com link para download.
- Tela do aparelho ligada enquanto o WebSocket está aberto.
- Simulador no próprio navegador, que imita a ponte e a Master reproduzindo um log, para desenvolver
  e demonstrar sem o carro.
- Terceiro card na Home e barra do topo utilizável em celular.

Fora desta entrega: handshake com a Master e leitura de sinais (E2), painéis, gravação e alarmes;
adaptar Mapa e Datalog para celular; qualquer escrita na ECU.

## Capabilities

### New Capabilities

- `live-connection`: seção "Ao vivo", ligação com a ponte, controle do Bluetooth, ajuda de conexão,
  tela ligada e simulador.

### Modified Capabilities

- `home`: card de entrada "Ao vivo".
- `navigation-guards`: rota "Ao vivo" sem guard e barra do topo em telas de celular.

## Impact

- `frontend/`: nova pasta `features/live/` e código do protocolo, rota, `TopBar`, `HomePage`, e um
  log de demonstração empacotado (vindo do modo demonstração do `mi-dashboard-android`). Sem
  dependências novas.
- `mi-wifi-bridge` (outro repositório): o firmware cria hoje a rede `mi-wifi-bridge`. É preciso
  mudar `WIFI_AP_SSID` para `Master Injection WiFi Bridge` e regravar o ESP32.
- O app publicado em HTTPS passa a abrir `wss://192.168.4.1`, o que exige a CA local instalada no
  celular.
