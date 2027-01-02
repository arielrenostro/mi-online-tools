# Blocos do CSV de mapa ↔ telas

Cada linha é `#CÓDIGO;v1;v2;…;v16`.

**Nível de certeza:** "valores" = os números do `206-map.csv` batem com o que a tela mostrou.
"hipótese" = batem só em parte. "Confirmado por edição" = passou pelo método editar → salvar →
comparar (ver [SKILL.md](SKILL.md)); por enquanto, os campos de Ajustes Básicos das tabelas `#X02`,
`#X01` e da Aceleração rápida, a Borda do Sinal e as sete curvas de Correções. Ao confirmar outro campo, troque o nível.

Convenções: tabelas `01`–`16` vêm do **menor** MAP (20 kPa) para o maior; temperaturas em Kelvin
(253 = -20 °C); lambda ×1000; tensão da bateria ×10; VE em ‰.

## Mapas

| Código | Tela | Certeza |
|---|---|---|
| `#I01`–`#I16` | Ignição, mapa principal | valores |
| `#I20`, `#I21` | Eixos RPM e MAP | valores |
| `#I30`, `#I31` | Avanço × CLT e × IAT (8 valores + 8 temperaturas) | confirmado por edição |
| `#I40` | Dwell × bateria (8 µs + 8 tensões) | confirmado por edição |
| `#F01`–`#F16` | Combustível, mapa principal (VE) | valores |
| `#F30`, `#F31`, `#F32` | Correção × CLT, × IAT, partida × CLT | confirmado por edição |
| `#F40` | Tempo morto × bateria | confirmado por edição |
| `#A01`–`#A16` | Lambda alvo | valores |
| `#V01`–`#V16` | Mapa Comando | valores |

"Correções Aut." não é gravada no CSV.

### Correções (curvas de 8 pontos)

Testado em 2027-01-02. Cada curva é uma linha inteira: pos. 1–8 valores, pos. 9–16 eixo.

| Escala | Tela → arquivo | Teste |
|---|---|---|
| Percentual, tempo morto (µs), dwell (µs), graus | 1:1 | 135→138, 1422→1427, 6650→6673, 5→9 |
| Temperatura | °C + 273 | 0→7 (280), 0→3 (276) |
| Tensão | × 10 | 9→8 (80) |

- Avanço negativo é salvo e enviado como está (`-3`). Negativo nas outras curvas não foi confirmado.
- **Tensão com decimal** (ex.: 9,5) aparece na tela, mas o salvar falha ("Falha ao gravar arquivo!") e
  deixa o arquivo incompleto. Use só valores inteiros.
- **Gravar** na sub-aba envia as linhas inteiras direto, sem ler antes: ignição `#I30`, `#I31`,
  `#I40`; combustível `#F30`, `#F31`, `#F32`, `#F40`.

## Ajustes

| Código | Conteúdo | Certeza |
|---|---|---|
| `#A20` | Sonda lambda: 8 lambdas + 8 tensões (mV) | valores |
| `#A21` | 8 + 8 valores, tela não identificada | — |
| `#A30` | Malha fechada e lambda × TPS | valores |
| `#T01` | TPS e marcha lenta | valores |
| `#T02` | Acelerador eletrônico | valores |
| `#T03` | Resposta do pedal: 8 do modo 1 + 8 do modo 2, abaixo | confirmado pela comunicação |
| `#T04` | Lenta por ponto | valores |
| `#T10` | não identificado | — |
| `#X01` | Lenta × CLT: pos. 1–8 RPM (1:1), pos. 9–16 CLT (arquivo = °C + 273) | confirmado por edição |
| `#X02` | Ajustes básicos, abaixo | valores |
| `#X03`, `#X04` | RAW de IAT e de CLT | valores |
| `#X05` | Sensores MAP e boost (pos. 1–8), aceleração rápida (pos. 9–15), borda do sinal (pos. 16), abaixo | pos. 1–8 por valores |
| `#X06` | Ar-condicionado (pressão, ventoinhas) | hipótese |
| `#X07` | Janela do knock (6553) | hipótese |
| `#X08`, `#X09` | Pressão por rotação: `#X08` overboost, `#X09` normal | confirmado pela comunicação |
| `#X10` | Controle de boost, abaixo | confirmado pela comunicação |
| `#X11` | Consumo, partida a frio, launch control | hipótese |
| `#X12` | Flat shift, roll start | hipótese |
| `#X13` | Comando on/off e coletor variável | hipótese |
| `#X15` | não identificado (zeros) | — |
| `#C01`, `#C02` | Mensagens CAN 1 e 2 | valores |
| `#G01` | não identificado | — |
| `#G02` | Pos. 1–6 velocidade a 3000 RPM e 9–14 overboost (%), ambas de N+1ª a 6ª | confirmado pela comunicação |
| `#G03`–`#G08` | Pressão alvo, uma linha por marcha (N+1ª a 6ª), 16 rotações | confirmado pela comunicação |
| `#V20` | Comando continuamente variável (PWM, ganhos) | valores |

### Resposta do pedal (confirmado pela comunicação)

Testado em 2027-01-02: software 2.0.37 ligado ao simulador, um valor de cada modo alterado na tela.

- Pos. 1–8: borboleta (%) do Modo 1; pos. 9–16: do Modo 2. Escala 1:1 (10→11 mudou a pos. 4; 40→43, a pos. 12).
- O eixo do pedal não está na linha: é fixo em 0, 14, 28, 42, 57, 71, 85 e 100 %.
- Na sub-aba "Acelerador e Lenta", **Ler** pede `#T01`–`#T04` e **Gravar** envia as quatro linhas
  inteiras direto, sem ler antes; ao final do Gravar abre o aviso "Dados enviados".

### `#X02`, por posição (confirmado por edição)

Arquivo: `940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2`

| Pos. | Campo | Escala |
|---|---|---|
| 1, 2 | Pulso base, pulso de partida | tela em µs = arquivo × 10 |
| 3, 4 | Ângulo de injeção, timer da bomba (× 0,1 s) | 1:1 |
| 5, 6 | Offset de ignição, dwell adicional | 1:1 |
| 7, 8, 9 | Shift Light, RPM Máximo, Hister. Max. RPM | 1:1 |
| 10, 11 | Cut off in, cut off out | 1:1 |
| 12 | Valor Cilindro 1 (fase do motor) | 0 Negativo, 1 Positivo, 2 Semi Sequencial |
| 13 | Divisor de velocidade | 1:1 |
| 14, 15, 16 | Aceleração rápida, abaixo | |

A **Borda do Sinal** (sensor de rotação) é a posição 16 de `#X05`: 0 Negativo, 1 Positivo.

Os pulsos aceitam 1 µs na tela, mas o arquivo corta o último dígito (9405 → 940).

**Ler no Dente** (sensor de fase) não está no CSV: editar não muda nenhuma linha, e abrir um arquivo
**não** limpa o campo, que fica com o valor digitado. Não se sabe se ele chega à ECU.

### Aceleração rápida (confirmado por edição)

Testado em 2027-01-01 alterando os campos na tela, salvando e comparando com a base.

| Linha, pos. | Campo | Tela → arquivo | Teste |
|---|---|---|---|
| `#X05`, 9 | dTPS Const. | 1:1 | 140→141 |
| `#X05`, 10 | dTPS Gatilho (‰/s, por mil) | 1:1 | 4→11 |
| `#X05`, 11 e 12 | Rápida × RPM: início e fim da rampa | 1:1 | 1500→1600, 5000→5100 |
| `#X05`, 13 e 14 | Rápida × ângulo TPS: início e fim da rampa | × 10 | 5→6 (60), 40→41 (410) |
| `#X05`, 15 | dTPS Adic. Max. (µs) | ÷ 20, truncado | 2000→2030 (101) →2040 (102) |
| `#X02`, 14 | Nº Pulsos por Ciclo | 1:1 | 2→4 |
| `#X02`, 15 | dTPS Kick (%) | × 10 | 10→13 (130) |
| `#X02`, 16 | Nº Pulsos Kick | 1:1 | 2→3 |

**Rápida × RPM** e **Rápida × Ângulo TPS** são rampas: o primeiro campo é o ponto em que o
enriquecimento vale 100%, o segundo é o ponto em que vale 0%, com queda linear entre os dois (100%
constante antes do primeiro, como mostra o gráfico). Exemplo do `206-map.csv`: 100% até 1500 RPM,
0% a partir de 5000 RPM; no ângulo de TPS, 5 e 40. O desenho do gráfico é esquemático: não mudou
quando os valores foram alterados.

**rpm kick <** não está no CSV: editar o campo não muda nenhuma linha, e abrir um arquivo zera o campo
(visto pelo usuário). Salvar e reabrir um mapa **perde esse valor**.

**rpm kick <** e **Ler no Dente** também não apareceram na comunicação (testado em 2027-01-02 com um
simulador): com 1234 e 37 nos campos, nenhum bloco enviado por **Gravar** (Ajustes Básicos) nem por
**Gravar tudo no módulo** trazia esses valores. Na leitura, o `rpm kick <` volta a 0 e o Ler no Dente
não muda, mesmo com valores distintos em `#X02` pos. 12, `#X05` pos. 16 e `#X15`. Não testado: módulo
identificado (a resposta certa ao `#D50` é desconhecida) e digitação pelo teclado.

### Controle Boost (confirmado pela comunicação)

Testado em 2027-01-02: software 2.0.37 ligado ao simulador com o `206-map.csv`, valores únicos
digitados e linhas enviadas comparadas.

| Linha, pos. | Campo | Tela → arquivo |
|---|---|---|
| `#X10`, 1 | Freq. da Válvula | posição na lista, 1 = 50,0 Hz (50 · 25 · 16,7 · 12,5 · 10 · 8,3 · 7,1 · 6,3 · 5,6 · 5); a posição 1 foi deduzida das outras |
| `#X10`, 2, 3, 6 | TPS Contr. Boost, Ganho P, Max. Pressão | 1:1 |
| `#X10`, 4 | Ganho I | × 3,2768, arredondado |
| `#X10`, 5 | Máx. Ação de I | × 500 ÷ Ganho I, arredondado |
| `#X10`, 7–16 | não estão na tela (parecem temperaturas das ventoinhas) | — |

- A Master usa o **menor** entre o alvo da marcha e a pressão por rotação; 9999 não limita.
- Ao atingir a Max. Pressão, a válvula N75 abre 100%. Não se sabe como o overboost atua.
- **Gravar** dessa tela envia só `#X08`, `#X09` e `#X10`; `#G02` a `#G08` só vão em **Gravar tudo no
  módulo**.
- Limites vistos na tela: Ganho P 500, Ganho I 1000, Máx. Ação de I 1500.
- **Ganho I = 0 quebra o software** (divisão por zero) ao gravar.
