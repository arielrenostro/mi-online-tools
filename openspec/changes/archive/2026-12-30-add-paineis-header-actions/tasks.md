# Tasks

## 1. Botão de gravação

- [x] 1.1 Extrair a execução das ações de `CurrentRecording` para um módulo comum em
  `features/recordings/`; verificar com um teste que `start` passa o estado do simulador e que
  `pause`/`resume` chamam o store.
- [x] 1.2 Criar os ícones `record`, `pause` e `play` e o `RecordingButton` (rótulos, desabilitado sem
  transmissão) e colocá-lo na `TitleBar` só em Painéis; verificar no navegador, com o simulador, o
  ciclo iniciar, pausar, retomar e o mesmo estado em Gravações.

## 2. Atalho de alarmes

- [x] 2.1 `screenInfo` devolve Painéis como retorno de Alarmes quando `from` for `PAINEIS_PATH`;
  verificar com testes em `utils/navigation.test.ts`, com e sem origem.
- [x] 2.2 Adicionar o sino na `TitleBar` e repassar o estado na lista e no editor de alarme;
  verificar no navegador os três cenários de retorno do delta de `app-shell`.

## 3. Integração

- [x] 3.1 Atualizar o Purpose/índice que citar Gravações como único controle, se houver; verificar com
  `openspec validate add-paineis-header-actions --strict`.
- [x] 3.2 Rodar `npm test` e `npm run build` e conferir a barra em 360 px, em pé e deitado.
