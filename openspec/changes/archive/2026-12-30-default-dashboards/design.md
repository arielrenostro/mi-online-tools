# Painéis padrão

## Intenção
Trocar os três painéis padrão atuais (Valores, Instrumentos, Gráficos), organizados por tipo de
instrumento, por cinco organizados por momento de uso: **Rua, Monitor, Acerto, Turbo, Saúde**.

## Abordagens
- Quatro por situação: menos painéis para deslizar, mas sem o Monitor.
- Manter os atuais e somar novos: não quebra o hábito, mas repete sinais.
- **Cinco por situação (escolhida):** os quatro propostos, com o Rua redesenhado, mais o Monitor.

## Retrato (2 colunas × 6 linhas)
Lido linha a linha; "2×N" = largura × altura em células.

| Painel | Widgets |
|---|---|
| Rua | barra RPM (2×1); gauge MAP, gauge Boost; valor CLT, valor IAT; gauge Lambda 1, gauge Lambda Target; valor Lambda Corr, valor Inj. Utiliz.; gauge Pressão Óleo, valor Batt Volt. |
| Monitor | valor RPM, gauge CLT; gauge Pressão Óleo, gauge IAT; gráfico Boost+Boost Target+MAP (2×2); gráfico Lambda 1+Lambda Target+Lambda Corr (2×2) |
| Acerto | valor Lambda 1, valor Lambda Target; valor Delta Lambda 1 Target, valor Lambda Corr; indicador Lambda Loop, valor VE; gráfico Lambda 1+Lambda Target (2×2); gráfico RPM+MAP (2×1) |
| Turbo | gauge Boost (1×2), valor Boost Target, valor Delta Boost Target (ao lado do gauge); valor RPM, valor Pedal; valor Ign. Adv., valor Knock; gráfico Boost+Boost Target (2×2) |
| Saúde | barra CLT, barra IAT; barra Pressão Óleo, valor Batt Volt.; barra Inj. Utiliz., valor Inj. Efetivo; valor Knock, valor Lambda 1; gráfico RPM+Pressão Óleo (2×1); gráfico CLT+IAT (2×1) |

## Paisagem (4 colunas × 3 linhas) — proposta, mesmos sinais e tipos
| Painel | Linhas |
|---|---|
| Rua | RPM (2×1), MAP, Boost / CLT, IAT, Lambda 1, Lambda Target / Lambda Corr, Inj. Utiliz., Pressão Óleo, Batt Volt. |
| Monitor | RPM, CLT, Pressão Óleo, IAT / os dois gráficos lado a lado (2×2 cada) |
| Acerto | Lambda 1, Target, Delta, Corr / Loop, VE, gráfico RPM+MAP (2×1) / gráfico lambda (4×1) |
| Turbo | Boost (1×2) + Target, RPM, Ign. Adv. / Delta Boost, Pedal, Knock / gráfico (4×1) |
| Saúde | CLT, IAT, Pressão Óleo, Batt / Inj. Utiliz., Inj. Efetivo, Knock, Lambda 1 / os dois gráficos (2×1 cada) |

## Alarmes (em todos os painéis onde o sinal aparece como valor, gauge ou barra)
CLT ≥ 105 ºC · IAT ≥ 60 ºC · Pressão Óleo ≤ 1,0 bar · Batt Volt. ≤ 12,0 ou ≥ 15,0 V ·
Inj. Utiliz. ≥ 85 %. Sem limite para RPM, Knock, boost e lambda.

## Comportamento
- Todos com marcadores de pico ligados.
- Quem nunca alterou painéis recebe os novos automaticamente (os padrões não são gravados).
  Quem já alterou mantém a própria lista; não há migração.
- Painel ativo salvo que aponte para um id antigo abre o primeiro (Rua).

## Restaurar padrão (acrescentado durante a implementação)
Em "Editar painéis", cada orientação tem "Restaurar padrão", que oferece os cinco originais. Se o
painel existe sem mudanças, só avisa. Se existe com mudanças, pede confirmação e volta ao original no mesmo lugar (nome, grade e widgets).
Se foi apagado, é acrescentado no fim. É também o caminho para quem já tinha mexido nos painéis
receber os novos.

## Fora do escopo
Novos tipos de widget, novos sinais, Potência e Torque.

## Para quem implementa
`frontend/src/live/dashboard/defaults.ts` hoje só gera widgets 1×1 sem limites: precisa aceitar
spans e limites. Atualizar `defaults.test.ts`, os testes do `dashboardStore` que usam os ids antigos
e a contagem, e os requisitos "Default dashboards" de `openspec/specs/live-dashboard`.
