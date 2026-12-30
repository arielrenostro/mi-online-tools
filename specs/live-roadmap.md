# Roadmap — módulo "Ao vivo"

Levantamento geral feito em 2026-12-29. Cada entrega passa pela própria análise antes de ser
implementada. O E1 (spec `live-connection`), o E2 (spec `live-telemetry`), o E3, o E4 (spec `live-dashboard`,
que substituiu o painel do E3), o E5 (spec `live-recording`), o E6 (spec `live-dashboard-editing`) e o
E8 (spec `live-phase`) estão implementados e validados; o E7 (spec `live-alarms`) também.

## Objetivo

Conectar o app, no iPhone ou Android dentro do veículo, à Master por um ESP32 que faz a ponte entre
o Bluetooth da ECU e WebSocket sobre WiFi.

## Decisões

- O módulo fica no `mi-online-tools`, como seção "Ao vivo" ao lado de Mapa e Datalog.
- A tela do aparelho fica ligada enquanto o app está em uso.
- Os riscos de hardware e de rede são tratados no projeto `mi-wifi-bridge`.
- Premissa: a v1 lê dados e não edita mapas nem grava na flash da ECU. A única escrita é a fase do
  motor, na RAM da ECU (spec `live-phase`).

## Os dois protocolos

```
+--------+  Bluetooth SPP  +-------+  WiFi / wss  +--------------+
| Master | <-------------> | ESP32 | <----------> | app (PWA)    |
+--------+                 +-------+              +--------------+
```

- **Ponte** (busca, conexão, pareamento, estados): ADR `docs/adr/0001-protocolo-websocket.md` do
  `mi-wifi-bridge`.
- **Master** (`#D50`, `#D01`, `#D02`, conversões): os bytes passam pela ponte sem alteração.
  Referência em `mi-dashboard-android/openspec/reference/`.

## Entregas, em ordem

| # | Entrega | Conteúdo | Tam. |
|---|---------|----------|------|
| E1 | Conexão com a ponte | Seção "Ao vivo", cliente da ADR, tela sempre ligada, simulador | M |
| E2 | Telemetria e sinais | Protocolo da Master e lista nome/valor ao vivo | M |
| E3 | Painel fixo simples | Tela única, sinais e posições fixos, sem configuração | P |
| E4 | Painel de instrumentos | Valor, gauge, barra, gráfico e indicador, em retrato e paisagem | G |
| E5 | Gravação de datalog | Igual ao Android, e abrir o log no módulo Datalog | M |
| E6 | Editor de painéis | Montar, redimensionar e salvar vários painéis | G |
| E7 | Alarmes | Limites visuais e sonoros, faixas no gauge | M |
| E8 | Fase do motor | Ler e inverter a fase, sem gravar na memória | P |

Tamanho relativo: P, M, G.

## Notas por entrega

### E1 — Conexão com a ponte

- Simulador que implementa a ADR e reproduz um log gravado, para desenvolver sem o carro.
- A rede do ESP32 deve se chamar `Master Injection WiFi Bridge`; a ajuda de conexão a cita.
- Manter a tela ligada usa a Screen Wake Lock API. No iOS, conferir a versão mínima (16.4 no
  Safari, 18.4 no app instalado).

### E2 — Telemetria e sinais

- Referência visual: a lista "Sinais" à direita da aba Gráficos (`datalog-charts`).
- Os valores usam as mesmas conversões e cálculos do módulo Datalog. Potência e Torque seguem o
  cálculo deste app, que difere do Android.
- Cada quadro `#D01`/`#D02` atualiza a tela sozinho; o pareamento fica para o E5.
- Implementado e validado (spec `live-telemetry`).

### E3 — Painel fixo simples

- Objetivo: ter algo utilizável antes do painel completo.
- Sinais: RPM, MAP, Boost, Lambda 1, Lambda Target, Lambda Corr, Ign. Adv., CLT, IAT, Batt Volt. e
  Pressão Óleo, cada um com mínimo e máximo da sessão. A lista completa continua abaixo do painel.
- Implementado e validado; substituído pelos painéis do E4.

### E4 — Painel de instrumentos

- Referência: capability `dashboard` do `mi-dashboard-android`.
- O layout do E3 virou o painel padrão "Valores".
- Três painéis fixos por orientação e uma tela de showcase (Ajustes). Criar e editar é o E6.
- As zonas de limite já são desenhadas; os limites chegam com o E6 (widget) e o E7 (alarme).
- Implementado e validado (spec `live-dashboard`).

### E5 — Gravação de datalog

Referência: capability `datalog-recording` do `mi-dashboard-android`.

Implementado (specs `live-recording` e `datalog-recordings`, tela Gravações em Telemetria) e validado. A gravação não
é garantida com o app em segundo plano ou com a tela bloqueada.

- Iniciar, pausar, retomar e parar, com opção de gravar automaticamente ao conectar.
- O mesmo arquivo continua após queda com reconexão e só fecha na desconexão voluntária.
- Tempo decorrido e tamanho à vista.
- Gravação em intervalos curtos, para não perder o log se o app fechar.
- Mesmo cabeçalho CSV, com tokens crus, e nome próprio (`master_log_AAAAMMDD_HHmmss.csv`).
- Lista dos logs gravados, com compartilhar e excluir (`datalog-management`).

### E6 — Editor de painéis

Referência: capabilities `dashboard-management` e `dashboard-editing` do `mi-dashboard-android`.

Implementado e validado no celular (spec `live-dashboard-editing`): lista por orientação e editor próprio, com os painéis
gravados no aparelho. Sem arrastar widgets; limite de alerta em branco fica sem limite até o E7.

### E7 — Alarmes

Não estava no pedido original. Entrou porque o painel do Android usa os alarmes para desenhar as
faixas de limite.

Implementado como no Android (spec `live-alarms`): condições combinadas, severidade, som, duração
mínima e silêncio, na tela Alarmes em Telemetria, com os alarmes iniciais do Android; validado no
celular. O alerta toca também com o iPhone no silencioso, interrompendo a música. Não há som com o app em segundo plano ou com a tela bloqueada.

### E8 — Fase do motor

- Fora da ordem das demais: pedido depois do levantamento.
- Referência: specs `phase-write` e `ecu-protocol` do `mi-dashboard`.
- Implementado e validado no carro (spec `live-phase`).
