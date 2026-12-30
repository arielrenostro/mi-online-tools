# MasterInjection — Datalog (CSV)

Formato do arquivo de datalog gerado pelo software da ECU e regras de parsing.

## Formato do arquivo

CSV separado por `;`. Gerado em tempo real; quando o software reinicia (sem encerrar a sessão de log), reescreve o cabeçalho no meio do arquivo.

```
Timestamp;Event;Mess 1;RPM;MAP;Boost;Load %;Idle;Lambda 1;Inj. Pulse;...
1778957562179;;#D01;839;37;100;20;20;1018;146;...
1778957562298;;#D01;846;37;100;20;20;1021;146;...
```

## Arquivos gravados pelo próprio app

O app também gera este CSV ao gravar o datalog ao vivo (capability `live-recording`): mesmo
cabeçalho do app Android, `Event` em branco e os tokens dos quadros `#D01` e `#D02` como chegaram.
Nome: `master_android_log_file_{yyyyMMdd}_{HHmmss}.csv`, com `_simulador` quando vem do simulador.

## Colunas relevantes para tuning

Colunas identificadas sempre pelo **nome** (header), nunca por índice.

| Coluna | Sinal | Unidade | Conversão raw→real |
|--------|-------|---------|--------------------|
| `Timestamp` | Timestamp Unix | ms | `int` |
| `RPM` | Rotações | RPM | `int(raw)` |
| `MAP` | Pressão coletor admissão | kPa | `int(raw)` |
| `Boost` | Pressão de boost (ref. atmosférica) | kPa | `int(raw)` |
| `Lambda 1` | Lambda medido pela sonda | λ | `float(raw)/1000` |
| `Inj. Utiliz.` | Duty cycle do injetor | % | `int(raw)` |
| `VE Value` | VE calculada pela ECU | % | `float(raw)/10` |
| `Ign. Adv.` | Avanço de ignição | º | `int(raw)` |
| `CLT` | Temp. líquido arrefecimento | ºC | `int(raw)-273` |
| `IAT` | Temp. ar admitido | ºC | `int(raw)-273` |
| `KM/H` | Velocidade | km/h | `int(raw)` |
| `Lambda Loop` | Modo de controle de lambda | — | `int(raw)` → `0`=open, `1`=closed, `2`=closed + auto-correção |
| `Lambda Target` | Lambda alvo da ECU | λ | `float(raw)/1000` |
| `Lambda Corr` | Correção de combustível (fuel trim) | % | `(float(raw)-1000)/10` |
| `Turbo Target` | Pressão de boost alvo (no app o sinal se chama **Boost Target**; a coluna do CSV continua `Turbo Target`) | kPa | `int(raw)` |
| `ACC %` | Posição do acelerador (pedal) | % | `min(100.0, float(raw)/990.0*100.0)` |
| `Inj. Pulse` | Tempo de injeção (já inclui o dead time) | ms | `float(raw)/100` (1337 → 13,37 ms; 10 µs por unidade) |
| `Inj. DT` | Dead time do injetor (varia com a tensão da bateria) | ms | `float(raw)/1000` (1100 → 1,1 ms) |
| `ACP %` | Pressão do compressor do A/C (o nome diz `%`, a unidade é kPa) | kPa | `int(raw)` |
| `dACC %` | Variação do acelerador (positivo = pedal subindo) | % | `(int(raw)-5000)/100` — 5000 = zero; divisor **não verificado** na ECU |
| `Batt Volt.` | Tensão da bateria | V | `float(raw)/10` |
| `Load %` | Carga informada pela ECU (sinal `Load`, coluna opcional) | % | `int(raw)` |
| `Knock` | Detonação informada pela ECU (coluna opcional) | — | `int(raw)` |
| `Lambda 2` | Neste setup carrega a pressão de óleo, não um segundo lambda | bar | `float(raw)/100` (173 → 1,73 bar) |

### Notas sobre conversores

- **CLT/IAT**: raw em Kelvin; subtrair 273
- **Lambda 1 / Lambda Target**: raw = lambda × 1000; dividir por 1000
- **Lambda Corr**: offset 1000, escala ×10; `(raw-1000)/10`. raw=1020 → +2.0%; raw=980 → -2.0%
- **ACC %**: raw 0–990; normalizar para 0–100%, clampar em 100%
- **Inj. Pulse / Inj. DT**: escalas diferentes (10 µs e 1 µs por unidade). `Inj. Efetivo = Inj. Pulse − Inj. DT` é derivado no parse (só existe se as duas colunas existirem)
- **Delta Lambda 1 Target / Delta Boost Target**: derivados no parse, sempre calculados (as entradas são colunas obrigatórias). `Lambda 1 − Lambda Target` (λ) e `Boost − Boost Target` (kPa); positivo = mais pobre / boost acima do alvo
- **dACC %**: 5000 = pedal estável; o divisor 100 é a melhor leitura disponível, não calibrada — não usar em cálculo
- **Lambda Loop**: `0`=open loop (ECU não corrige), `1`=closed loop (ECU corrige), `2`=closed loop com auto-correção de combustível ativa

### Colunas presentes mas não usadas na v1

`Event`, `Mess 1`, `Mess 2`, `Idle`, `A/C Input`, `Start Input`, `Outputs 1`, `Outputs 2`, `Ign. Dwell`, `Strobo Angle`. As duas colunas finais chamadas `0`: a última é a marcha (sinal `Marcha`, ver `datalog-import`); a outra não é usada.

## Regras de parsing

### 1. Identificação do header

Linha é **header** quando contém os campos `RPM`, `MAP` e `Lambda 1` (a coluna `Timestamp` é opcional). O parser deve achar o header **em qualquer linha** (não só a primeira); ao reencontrá-lo, continua lendo com o novo mapeamento de colunas.

```python
def is_header(line: str) -> bool:
    fields = line.split(';')
    return all(name in fields for name in ('RPM', 'MAP', 'Lambda 1'))
```

### 2. Leitura dos dados

```python
for line in file:
    if is_header(line):
        column_map = build_column_map(line)  # nome → índice
        continue
    if not column_map:
        continue  # aguardando o primeiro header
    row = parse_row(line, column_map)
    if row:
        rows.append(row)
```

### 3. Coluna Timestamp

O arquivo traz ms Unix; o modelo guarda `timestamp_ms` relativo à primeira linha válida (`0`). Cada linha seguinte soma ao tempo anterior o intervalo real entre os `Timestamp` das duas, inclusive pausas longas. Soma `100` (ms) quando não há intervalo utilizável:

- o trecho não tem a coluna (header sem `Timestamp`);
- é a primeira linha com `Timestamp` depois de um trecho sem ele;
- o `Timestamp` voltou ou se repetiu (relógio reiniciado ou ajustado). Os intervalos seguintes são medidos a partir do novo valor.

Assim `timestamp_ms` é sempre estritamente crescente. A presença da coluna é reavaliada a cada header.

### 4. Validação de linhas

Descartar se: nº de campos ≠ esperado pelo header atual; `Timestamp` (quando presente) não numérico; `RPM` ou `MAP` não inteiros válidos.

Linhas com `Event` preenchido (alarmes) podem virar metadados, mas não entram na análise.

### 5. Estrutura resultante por linha

Cada linha vira um `DatalogRow` (campos em [architecture/frontend/types.md](../architecture/frontend/types.md)): `timestamp_ms`, `rpm`, `mapKpa`, `lambda1`, `lambdaCorrecao`, `lambdaTarget`, `veValueRaw`, `clt`, `lambdaLoop` (0/1), `pedal`. As colunas não usadas na v1 são descartadas no parsing.

## Performance

- Datalogs podem ter dezenas de milhares de linhas (~30 min @ 10 Hz ≈ 18.000)
- Parsing em streaming (linha a linha), sem carregar o arquivo inteiro em memória
- Múltiplos datalogs: cada um parseado independentemente e concatenado na sessão
