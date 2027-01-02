---
name: master-injection
description: Use when operating the official MasterInjection Windows software (MasterInjection.exe), finding where a setting lives in it, loading or saving a map CSV with it, or identifying which part of the map CSV a screen field corresponds to.
---

# Master Injection (software oficial)

Software Windows oficial da ECU MasterInjection (versão observada: 2.0.37). O `mi-online-tools`
reimplementa parte dele por engenharia reversa, então ele é a referência de comportamento.

- Executável: `C:\Program Files (x86)\Master Injection\MasterInjection.exe` (no menu Iniciar: "Master Injection").
- Mapa de exemplo: `206-map.csv`, na mesma pasta. **Nunca altere nem sobrescreva este arquivo.**
- Blocos do CSV ↔ telas: ver [mapa-csv.md](mapa-csv.md).

## Regras de segurança

- Sem ECU presente, trabalhe **desconectado**, sobre um CSV, ou conectado ao simulador (ver "Conectar
  sem ECU").
- Com algo conectado, **Gravar**, **Gravar tudo no módulo**, **Salvar na Memória**, **Strobo -/+** e
  **Fechar/Abrir** (malha lambda) mexem na ECU. Só acione com pedido explícito do usuário.
- A pasta que o diálogo de abrir/salvar sugere pode ser a de mapas reais do usuário. Informe sempre o
  caminho completo e salve em arquivo **novo** (ex.: `C:\Users\Public\<nome>.csv`).

## Como operar (computer-use)

1. `request_access(["Master Injection"])`, `open_application`, `app_screenshot`.
2. **Abas e sub-abas não aceitam clique em segundo plano** (alguns botões também não):
   peça `request_full_control`, e devolva com `release_full_control` ao terminar.
3. **Espere 2–3 s depois de trocar de aba** antes do screenshot; a tela desenha aos poucos e a
   captura imediata mistura a aba anterior com a nova.
4. A janela pode abrir em qualquer monitor (`switch_display`).
5. Os índices de elemento mudam a cada captura; capture de novo antes de usar `element_index`.
6. Avisos ("Dados carregados…", "Dados salvos…") são janelas modais separadas: veja com
   `app_list_windows` e feche no OK (ou Return). Enquanto abertos, a janela principal não atualiza.

### Abrir um CSV

Aba **Ajustes Iniciais** → **Ler Arquivo do PC** → no diálogo "Abrir", preencher o nome com o
caminho completo → **Abrir** → OK no aviso. Isso preenche todas as telas.

Em segundo plano, o clique em **Ler/Gravar Arquivo** pode responder "app is not responding" mesmo
tendo aberto o diálogo: confira com `app_list_windows` antes de repetir. No diálogo "Abrir",
`app_ax_find` não acha o campo Nome; use coordenada.

### Salvar um CSV

**Nunca confirme o diálogo sem conferir o campo Nome:** ele vem preenchido com o último arquivo usado
e pode mostrar a pasta do `206-map.csv`.

**Gravar Arquivo no PC** → no diálogo "Salvar como", digitar o caminho completo com letra de unidade
(caminho de rede `\\wsl.localhost\...` é recusado) → Return → OK. No WSL o arquivo aparece em `/mnt/c/...`.

## Identificar um campo no arquivo

1. Carregar o CSV e salvar sem editar, como **base** (o salvar normaliza `\r\r\n` em `\r\n` em
   algumas linhas, então compare base × editado, não original × editado).
2. Alterar **um** campo, com um valor que não apareça em outro lugar.
3. Salvar em outro arquivo e comparar com a base. A linha e a posição que mudaram são o campo.
4. Anotar a escala (ex.: tela 9400 µs → arquivo 940) e atualizar [mapa-csv.md](mapa-csv.md).

5. Ao terminar, peça ou faça a reabertura do `206-map.csv`, para não deixar valores de teste na tela,
   e informe quais arquivos de teste ficaram para apagar.

Um campo que não muda nenhuma linha pode não ser salvo no CSV (caso do rpm kick): teste com um
segundo valor e confirme reabrindo o arquivo.

**Células de tabela** (testado na Rotação na Lenta × CLT) não são expostas em segundo plano: peça
`request_full_control`, clique na célula, digite e clique em outra célula para confirmar. A linha
cinza (CLT) também é editável.

**Curvas das sub-abas Correções** (testado): com `request_full_control`, clique na célula, digite e
clique em outra célula para confirmar. Não digite decimais: o salvar passa a falhar até recarregar um
mapa.

**Controle Boost** (testado): com `request_full_control`, `triple_click` não seleciona o conteúdo dos
campos (o texto é acrescentado): clique, `End`, `shift+Home` e digite. A grade por marcha aceita
clique e digitação. A lista de frequência abre na seta.

**Ainda não testado:** grades 16×16, outras tabelas (ex.: curva da sonda lambda) e listas suspensas.
Registre aqui o que funcionar.

**Editar pela automação** funciona em segundo plano: `app_type` com `element_index` e
`mode: "replace"`, nos campos de texto e nos numéricos com setas, sem Tab/Enter. Ache os campos com
`app_ax_find(role: "AXTextField")`; os títulos vêm deslocados, então identifique pela posição.
Dá para alterar vários de uma vez (`app_batch`), cada um com um valor distinto.

- Se o Master Injection for a janela da frente, a edição em segundo plano é recusada: peça ao
  usuário para clicar em outra janela.
- O diálogo "Salvar como" pode ficar "not responding" e não aceitar digitação em segundo plano.
  Com `request_full_control` funciona: o campo Nome já vem selecionado, digite o caminho e clique em
  **Salvar**. Sem controle total, peça ao usuário para salvar, informando o caminho completo.
- O programa pode vir sozinho para a frente ao abrir esse diálogo, e o controle em segundo plano é
  solto. Avise o usuário e pergunte se continua; a comparação dos arquivos não precisa do programa.

## Telas

Abas principais: **Ajustes Iniciais · Dashboard · Mapas Ignição · Mapas Combustível · Mapas Lambda · Mapa Comando**.

Toda tela de dados tem **Ler** (pede à ECU o que está na tela) e **Gravar** (envia o que está na
tela). Algumas mostram diálogo de confirmação e outras não, então não conte com o aviso.

### Ajustes Iniciais

Coluna esquerda, fixa em todas as sub-abas:

| Bloco | Conteúdo |
|---|---|
| Comunicação | Porta COM, Conectar, Descon., estado (ex.: "Não Conectado") |
| Dados do Módulo | Ler tudo do módulo · Gravar tudo no módulo · **Salvar na Memória** |
| Back-Up/PC | Ler Arquivo do PC · Gravar Arquivo no PC |
| Informações do Módulo | Modelo e versão de SW (preenchidos pela ECU) |

"Gravar" envia para a RAM; "Salvar na Memória" torna permanente (ver spec `ecu-map-write`).

| Sub-aba | O que há nela |
|---|---|
| Ajustes Básicos | Pulso base e de partida, ângulo de injeção, bomba, cut off, divisor de velocidade, estratégia dos mapas, aceleração rápida, sensor de rotação e de fase, dwell na partida, estrobo, grupo **Controle de Rotação** (Shift Light, RPM Máximo, Hister. Max. RPM, tabela Rotação na Lenta × CLT) |
| Sensores IAT/CLT/MAP/BOOST | Tabelas RAW de IAT e CLT (com Ler/Gravar próprios e "RAW Calc."), calibração dos sensores MAP e boost |
| Sonda Lambda | Curva volts → lambda, malha fechada, mapa automático, lambda × TPS |
| Acelerador e Lenta | Tipo de acelerador, marcha lenta, TPS, acelerador eletrônico, lenta por ponto, resposta do pedal (2 modos) |
| Knock - CAM - Intake | Abas internas **Comando e Admissão Variável** e **Knock** |
| Controle Boost | Controle da válvula, pressão alvo por rotação e marcha, overboost, velocidade por marcha, pressão por rotação |
| Outras Funções | Consumo, partida a frio, launch control, flat shift, roll start, corte de giro, ventoinhas, CAN, ar-condicionado, piloto automático |

### Dashboard

Gauges e leituras em tempo real, RAW A/D, entradas e saídas.
- Datalog: intervalo (ms), Número do LOG, Incrementar Autom., Gravar Log, Marcar Início e Fim, **Inicia** / **Para**.
- Malha de Controle Lambda: **Fechar** / **Abrir**.

### Mapas

Grades 16×16: colunas RPM (400–6800), linhas MAP (20–240 kPa, maior em cima). Barra acima da grade:
campo + **P**, botões de decremento/incremento e **Int**.

| Aba | Sub-abas |
|---|---|
| Mapas Ignição | **Mapa Principal** (avanço) · **Correções** (avanço × CLT, × IAT, dwell × bateria) |
| Mapas Combustível | **Mapa Principal** (VE ‰, com painel "Tunning Mode") · **Correções** (× CLT, × IAT, partida × CLT, tempo morto × bateria) · **Correções Aut.** (grade de correção, Zerar, Aplicar Correções) |
| Mapas Lambda | sem sub-abas (lambda alvo /1000) |
| Mapa Comando | sem sub-abas (avanço alvo do comando) |

**Tunning Mode** (Combustível → Mapa Principal): **Inicia** só começa o streaming de dados; não altera
o mapa. O painel mostra o que importa para acertar combustível: lambda corrigido, lambda, rotação,
MAP, CLT, IAT e bateria.

**Correções Aut.** não existe no CSV do mapa, então abrir ou salvar arquivo não passa por ela.

Nos mapas principais há curvas 2D (× RPM, × MAP) com "3D > Simples", "Simples > 3D" e
"Enviar Simples". Pouco relevante; não explorar sem pedido.

## Conectar sem ECU

Não há ECU para teste. A alternativa é um par de portas COM virtuais: um simulador responde numa
ponta e o software conecta na outra. O com0com está instalado e o par **COM30 ↔ COM31** foi testado
nos dois sentidos (há outros pares na máquina, criados antes: não mexa neles).

**Conectar (testado):** em segundo plano, `app_type` com `mode: "replace"` e `COM30` na lista "Porta
COM", depois **Conectar**. O programa envia só `#D50\n` e já mostra "Conectado!!" sem resposta
nenhuma, então o aviso não prova que há ECU. **Descon.** não envia nada.

**Ler e Gravar (testado, com um script respondendo na COM31):** "Ler tudo do módulo" envia `#D00`,
`#D50` e os pedidos de todos os blocos (`#I…`, `#F…`, `#A…`, `#T…`, `#X…`, `#C…`, `#G…`, `#V…`) sem
esperar cada resposta. **Gravar** em Ajustes Básicos envia `#X01`, `#X02`, `#X05` e `#X15` direto, sem
avisar nada. A resposta ao `#D50` que preenche Modelo/Versão não foi descoberta (o usuário dispensou).

**Resposta de leitura:** o programa só aplica o bloco na tela se a linha terminar em `;\r\n`
(ex.: `#X05;…;0;\r\n`). Só com `\n` ele ignora em silêncio.

**Ao terminar uma sessão de simulação, apague os logs da comunicação** (pedido do usuário).

**Simulador:** quem responde pela ECU é `tools/ecu-simulator/simulador.ps1` (uso no README da pasta).
Do WSL, rode em segundo plano:
`powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(wslpath -w tools/ecu-simulator/simulador.ps1)"`
Para o protocolo, ver `frontend/src/live/simulator/simulatorTransport.ts` e as specs
`live-telemetry` e `ecu-map-read`.
