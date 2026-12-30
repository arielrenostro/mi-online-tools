# Design

## Intenção

Gravar muitos logs no celular, sem que o app fique mais lento por isso, e levá-los ao PC para
análise. Referência de comportamento: `datalog-recording` e `datalog-management` do
`mi-dashboard-android`.

## Objetivos

- Não perder log: queda de conexão, app fechado ou bateria custam no máximo os últimos segundos.
- Arquivo intercambiável com o do Android e com o parser deste app.
- Muitas gravações não pesam na abertura do app.
- Alteração mínima no módulo Datalog.

## Fora do escopo

- Exportar logs importados (só gravações).
- Exportar ou excluir várias de uma vez, renomear, marcar como exportada, enviar sozinho para nuvem.
- Gravar com o app em segundo plano: o navegador pode suspendê-lo.
- Reestruturar a aba Logs ou o carregamento de logs.

## Abordagens

1. **Lista própria de gravações (escolhida).** A gravação fica guardada sem ser processada; "Abrir"
   a transforma em log. Custa um armazenamento separado.
2. **Gravação vira log comum, desligado.** Menos tela nova, mas todos os logs são carregados e
   processados na abertura: com muitas gravações o app ficaria lento, e corrigir isso mexeria no
   módulo Datalog.
3. **Salvar direto numa pasta do aparelho.** Descartada: o iPhone não permite.

## Gravação

- **Linha:** `<unix_ms>;;<linha #D01>;<linha #D02>`, com os tokens como chegaram. O último `#D01`
  válido é pareado com o `#D02` válido seguinte; quadro sem par é descartado. Válido é o que a tela
  ao vivo também aceita. O horário é o da chegada do `#D02`.
- **Cabeçalho:** o `DatalogCsv.HEADER` do Android, igual. `Event` fica em branco.
- **Nome:** `master_android_log_file_{yyyyMMdd}_{HHmmss}.csv`, hora local do início, com sufixo
  numérico se repetir. No simulador, `_simulador` antes da extensão.
- **Estados:** parada, gravando, pausada. Iniciar só com a ECU transmitindo.
- **Queda involuntária:** o mesmo arquivo continua na reconexão, sem linhas no intervalo.
- **Fim:** "Parar" ou desconexão voluntária (desconectar, esquecer, cancelar, entrar ou sair do simulador).
- **Automático:** opção em Ajustes, **desligada** por padrão. Ligada, começa a gravar quando a ECU
  começa a transmitir. Depois de "Parar", só volta a gravar sozinha numa nova conexão voluntária.
- **App fechado ou recarregado:** na abertura seguinte a gravação interrompida aparece finalizada
  na lista, com o que foi salvo. Não é retomada.
- **Gravação sem linhas** (parada antes do primeiro par) é descartada.

## Onde ficam os controles

- **Tela ECU:** cartão "Gravação" logo abaixo do cartão de estado, com estado, tempo, tamanho e
  botões.
- **Painéis:** controle compacto (gravar, pausar, parar e tempo), visível também em tela cheia,
  porque é a tela usada ao dirigir. Não pode cobrir os widgets.
- Sem conexão, o cartão diz que é preciso conectar ou, com o automático ligado, que a gravação
  começará sozinha.

## Lista de gravações

Bloco "Gravações" na aba Logs, abaixo da lista atual, da mais recente para a mais antiga:

```
Gravações
  29/12 18:42 · 23 min · 2,1 MB    [Abrir] [Exportar] [×]
```

- **Abrir:** monta o CSV e usa o mesmo caminho da importação (`addLog`). A gravação continua na
  lista; abrir de novo avisa que o log já está carregado.
- **Exportar:** menu de compartilhar do aparelho com o arquivo CSV; sem suporte, baixa o arquivo.
- **Excluir:** pede confirmação. Não afeta o log já aberto.
- A gravação em andamento aparece marcada como tal, sem ações.
- Falha ao abrir ou exportar mostra a mensagem e mantém a gravação.

## Armazenamento

- IndexedDB versão 5: um registro por gravação (nome, início, duração, tamanho, linhas, estado) e
  as linhas em blocos, escritos a cada 1 s. A lista lê só os registros.
- Duração é o tempo gravado, sem pausas nem quedas.
- O app pede armazenamento persistente ao navegador (`navigator.storage.persist`).
- Falha ao escrever (sem espaço) para a gravação e avisa na tela; o que já foi salvo fica.
- Estimativa: cerca de 5 MB por hora.

## Restrições e riscos

- Sem backend: nada sai do aparelho sem o usuário exportar.
- Segundo plano ou tela bloqueada podem deixar buracos no log; a tela já é mantida ligada.
- No iPhone, o Safari sem o app instalado pode apagar os dados após dias sem uso: instalar o app.
- O compartilhar exige vir de um toque; montar arquivos grandes pode demorar e o navegador recusar.

## A cargo de quem implementa

- Nomes de arquivos e componentes, e o desenho visual, seguindo o `design-system`.
- Como impedir que duas abas abertas mexam na mesma gravação.
- Como garantir o compartilhamento de arquivos grandes dentro do toque.
- Testes, com o simulador como fonte.
