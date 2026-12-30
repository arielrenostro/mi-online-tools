# Tasks

## 1. Estado das duas conexões

- [x] 1.1 Em `live/status.ts`, adicionar o tom/estado "só na ponte" e os textos "Sem ponte" e "Ponte ok · sem Master" (também em `hooks/useConnectionStatus.ts`); atualizar `status.test.ts` e verificar com `npm test`
- [x] 1.2 Criar em `live/status.ts` a função que devolve as linhas "Ponte" e "Master" (texto e marca) para cada situação do delta `live-connection`; cobrir todas em `status.test.ts`

## 2. Telas

- [x] 2.1 Em `components/ui/StatusChip.tsx`, desenhar o anel com ponto (só na ponte) e o anel vazio das linhas; verificar no simulador a marca na navegação e no chip do Início
- [x] 2.2 Em `features/live/StateCard.tsx`, trocar o título único pelas duas linhas, mantendo detalhes, erro e botões; remover de `ecuView.ts` os títulos que deixarem de ser usados e ajustar `ecuView.test.ts`
- [x] 2.3 Em `pages/PaineisPage.tsx`, tirar o prefixo "ECU desconectada ·"; verificar o aviso com e sem ponte

## 3. Specs e verificação final

- [x] 3.1 Aplicar os deltas em `openspec/specs/` (`live-connection`, `app-shell`), como pede o `CLAUDE.md`; verificar com `openspec validate --specs`
- [x] 3.2 Percorrer os estados no navegador em 390×844 e deitado (simulador; ponte falsa para `reconnecting`, `replaced` e `incompatible`); `npm test` e `npm run build` sem erros
