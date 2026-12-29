# Tasks

## 1. Protocolo e transporte

- [x] 1.1 Criar os tipos das mensagens do ADR 0001, a interface de transporte e o transporte
      WebSocket; verificar com `npm run build`
- [x] 1.2 Criar o cliente da ponte (estados, comandos, pareamento, erros, versão, bytes como fluxo);
      verificar com testes usando um transporte falso
- [x] 1.3 Adicionar reconexão, limite de 5 s por tentativa, `4000`, cancelar e sinal de vida;
      verificar com testes de tempo simulado, incluindo eventos repetidos por `get_state`

## 2. Simulador

- [x] 2.1 Empacotar o log de demonstração e converter as linhas em quadros, com o intervalo do
      `Timestamp` ou 100 ms; verificar com testes dos dois casos
- [x] 2.2 Implementar o transporte simulado (busca com três dispositivos, um sem nome, PIN `1234`, `#D50`, `#D01`, `#D00`); verificar
      com um teste que vai da busca até os bytes chegarem

## 3. Tela "Ao vivo"

- [x] 3.1 Criar o store, a rota `#/live`, o item na barra do topo e a abertura da conexão só ao
      entrar na seção; verificar no navegador que Mapa e Datalog não abrem WebSocket
- [x] 3.2 Criar a tela de dispositivos, pareamento, estado conectado, erros e o botão do simulador;
      verificar o fluxo completo no simulador
- [x] 3.3 Implementar a lista de busca (só ao tocar em "Buscar", sem repetidos, sinal mais forte
      primeiro, "Buscando…" e "Nenhum dispositivo encontrado"); verificar com testes do store e no
      simulador
- [x] 3.4 Criar a camada de "Conectando…" e o card de ajuda com o link da CA; verificar com a ponte
      fora de alcance e com "Cancelar"
- [x] 3.5 Manter a tela ligada e avisar quando não houver suporte; verificar pedido, liberação e
      retorno à página

## 4. Entrada e celular

- [x] 4.1 Adicionar o card "Ao vivo" na Home e adaptar a barra do topo; verificar em 360 px e no
      desktop

## 5. Integração

- [x] 5.1 Rodar `npm test` e `npm run build`, e abrir a seção offline usando o simulador
- [x] 5.2 Atualizar `specs/live-roadmap.md` e `specs/architecture/overview.md` com o que mudou
- [ ] 5.3 Validar na placa, no iPhone e no Android: instalação da CA pelo card, busca, pareamento com
      a Master, queda do WiFi e tela ligada

## Workflow follow-up

- No `mi-wifi-bridge`, mudar `WIFI_AP_SSID` para `Master Injection WiFi Bridge` e regravar o ESP32
  antes da tarefa 5.3.
