# Tasks

## 1. Design system

- [x] 1.1 Adicionar tokens de cor, raios e densidades em `tailwind.config.ts` e `index.css`
- [x] 1.2 Redefinir a paleta `gray` para os neutros dos tokens
- [x] 1.3 Criar em `components/ui/`: botões, linha de lista, cabeçalho de seção, chip de status, célula de valor, card de navegação, estado vazio
- [x] 1.4 Criar em `components/ui/`: diálogo, campo de texto, seleção e switch (reaproveitando `ConfirmDialog` e `Switch`)

## 2. Shell e navegação

- [x] 2.1 Criar a barra inferior e o trilho lateral com os cinco destinos e ícones
- [x] 2.2 Criar a barra de título com voltar e ações
- [x] 2.3 Criar o `AppShell` e substituir `TopBar` no `RootLayout`, mantendo o `DatalogPage` montado
- [x] 2.4 Ajustar rotas em `App.tsx`: `/telemetria`, `/telemetria/paineis`, `/ecu` e redirecionamento de `/live`
- [x] 2.5 Persistir `telemetryScreen` e reabrir a última tela por destino, com testes
- [x] 2.6 Reposicionar o toast abaixo da barra de título e levar o indicador de run para "Mapas"

## 3. Telas novas

- [x] 3.1 Substituir `HomePage` pelo Início: card de conexão, cards das áreas e importação de arquivos
- [x] 3.2 Criar a tela Telemetria

## 4. ECU e Painéis

- [x] 4.1 Criar a tela ECU com estado, detalhes de tráfego, busca, pareamento, ajuda, simulador, fase e botões
- [x] 4.2 Trocar o `ConnectingOverlay` pelo estado inline e remover o `LiveStatusBar`
- [x] 4.3 Indicador de conexão no destino ECU, com testes dos quatro estados
- [x] 4.4 Criar os Painéis com painel, lista de sinais e estado vazio
- [x] 4.5 Abrir a ponte ao entrar em ECU ou Painéis, sem reabrir tentativa cancelada
- [x] 4.6 Implementar a tela cheia: esconder o shell, `requestFullscreen`, voltar/Esc e aviso sem dados

## 5. Telas existentes

- [x] 5.1 Trocar as classes `blue-*` de interação pelos tokens de destaque em Mapa, Datalog e Configurações
- [x] 5.2 Ajustar as cores do manifesto em `vite.config.ts`

## 6. Verificação e documentação

- [x] 6.1 Rodar `npm test` e `npm run build`
- [x] 6.2 Conferir no navegador em 360×640, 640×360 e desktop, com o simulador
- [x] 6.3 Conferir que os gráficos continuam montados ao trocar de destino e voltar
- [x] 6.4 Conferir tela cheia e instalação como PWA em Android e iPhone
- [x] 6.5 Atualizar o índice de specs do `CLAUDE.md`, o `README.md` e os Purpose de `home`, `navigation-guards`, `live-*` e `datalog-import`
