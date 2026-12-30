## Why

Dirigindo, não dá para ficar olhando os painéis. O motorista precisa ser avisado, na tela e por
som, quando o motor sai do que ele considera seguro. É a entrega E7 do `specs/live-roadmap.md`,
com o comportamento da capability `alarms` do `mi-dashboard-android`.

## What Changes

- Alarmes definidos pelo usuário: condições combinadas com E, severidade, som, duração mínima,
  descrição e nome.
- Tela "Alarmes" como quarto cartão em Telemetria: lista, ligar/desligar, criar, editar, apagar.
- Avisos flutuantes em qualquer tela, com "Silenciar".
- Som de alerta gerado pelo app.
- Painéis marcam os sinais em alarme e desenham as faixas vindas de alarmes simples.
- Duração do silêncio configurável em Ajustes.

## Capabilities

### New Capabilities

- `live-alarms`: definição, avaliação, avisos, som, silêncio e telas.

### Modified Capabilities

- `live-dashboard`: faixas vindas de alarmes e marcação dos sinais.
- `live-dashboard-editing`: limite em branco passa a seguir o alarme.
- `app-shell`: cartão "Alarmes" em Telemetria, telas internas e a camada de avisos.
- `app-settings`: duração do silêncio.
- `session-persistence`: os alarmes.

## Impact

`frontend/src/live/`, `features/live/`, `pages/`, `store/`, `components/shell/`,
`utils/navigation.ts`, `App.tsx`. Nenhuma dependência nova.
