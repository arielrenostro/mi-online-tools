# Proposal

## Why

Hoje a Master só é alcançada pela ponte ESP32 por WiFi. A Master é um dispositivo Bluetooth clássico
SPP, e o Chrome (desktop 117+, Android 138+) fala com ele pela Web Serial API: quem tem um navegador
assim pode usar o app sem a ponte.

## What Changes

- A tela ECU ganha a escolha entre "Ponte WiFi" (padrão, como hoje) e "Serial", salva no aparelho.
- No modo Serial o app abre a porta serial direto: o usuário escolhe a Master no seletor do
  navegador; busca e pareamento ficam com o sistema operacional.
- No modo Serial a tela mostra uma linha só ("Master") e uma ajuda de pareamento no lugar da ajuda
  de WiFi e certificado.
- A ponte só é procurada sozinha depois de ter respondido uma vez no aparelho; antes, em "Conectar".
- A escolha não aparece em navegador sem Web Serial (iOS, Firefox): nada muda neles.
- Handshake, quadros, gravação de logs, leitura e gravação do mapa seguem iguais nos dois modos.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `live-connection`: escolha do modo, conexão direta por Bluetooth e o que a tela ECU mostra em cada modo.
- `live-telemetry`: handshake e comando de parada valem para os dois modos.
- `app-shell`: o nome do estado desconectado no modo Serial.

## Impact

- `frontend/src/live/`: novo cliente serial; `ecuView.ts` e `status.ts` passam a conhecer o modo.
- `frontend/src/store/liveStore.ts`: escolha do cliente conforme o modo.
- `frontend/src/features/live/`, `pages/EcuPage.tsx`, `hooks/useConnectionStatus.ts`.
- Declaração local dos tipos da Web Serial (`live/webSerial.ts`), sem dependência nova.
- A ponte ESP32 não muda.
