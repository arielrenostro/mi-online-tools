# Tasks

## 1. Teste no aparelho

- [ ] 1.1 Com a Master pareada, rodar no console do app publicado (desktop, e no celular via
  `chrome://inspect`) um trecho com `requestPort`, `open({ baudRate: 115200 })`, `#D50` e `#D01`;
  confirmar que a Master é listada, responde e transmite por 5 min. Anotar o resultado no design.md.
  Se falhar, parar e rever a change

## 2. Cliente serial

- [x] 2.1 Adicionar os tipos da Web Serial e verificar que `npm run build` passa
- [x] 2.2 Criar `live/serialClient.ts` (design, decisões 1 a 4) e verificar com testes de porta falsa:
  escolher, cancelar o seletor, conectar, queda com nova tentativa, silêncio de 8 s, `#D00` antes de
  fechar, esquecer

## 3. Modo na loja e na tela

- [x] 3.1 Escolher o cliente por modo no `liveStore`, com a preferência salva, e verificar com testes:
  padrão, navegador sem suporte, troca de modo, simulador ligado e desligado
- [x] 3.2 Ensinar o modo a `ecuView` e `status.ts` e verificar com testes: uma linha só, "Sem Master",
  quando o seletor e a ajuda aparecem
- [x] 3.3 Tela ECU: seletor de modo, "Escolher a Master"/"Escolher outra Master", ajuda de pareamento,
  texto de "Esquecer" no modo Serial e toasts de falha; verificar no navegador nos dois modos

## 4. Documentação e integração

- [x] 4.1 Atualizar o Purpose de `live-connection` e `live-telemetry`, a tabela do `CLAUDE.md`, o
  `README.md` e `specs/architecture/overview.md`; verificar que citam os dois modos
- [x] 4.2 Rodar `npm test` e `npm run build` sem erros
- [ ] 4.3 No carro, em modo Serial: conectar, gravar um datalog, ler o mapa, desligar e ligar a
  ignição e confirmar a reconexão
