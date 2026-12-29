# Tasks

## 1. Extremos da sessão

- [x] 1.1 Função pura que acumula mínimo e máximo por sinal a partir de um quadro; testar primeiro valor, novo extremo, sinal ausente no quadro e valor negativo
- [x] 1.2 Guardar na `telemetryStore` e limpar junto com os valores; testar em `liveStore.test.ts` que queda mantém e que desconectar, esquecer e troca de simulador limpam

## 2. Painel

- [x] 2.1 Componente do painel com os 11 sinais, valor, unidade, mín/máx e "—"; testar a formatação sem unidade para cada um dos 11
- [x] 2.2 Posicionar em `LivePage`: painel, botões, lista; verificar no navegador com o simulador que a ordem é essa
- [x] 2.3 Grade 2×6 em retrato e 4×3 em paisagem, inteira visível; verificar no navegador em 360×640 e 844×390
- [x] 2.4 Esmaecer sem dados ou sem conexão; verificar no navegador com o simulador

## 3. Fechamento

- [x] 3.1 Atualizar `specs/live-roadmap.md` e `frontend/CLAUDE.md`; verificar com `openspec validate add-live-panel`
- [x] 3.2 `npm test`, `tsc` e `npm run build` sem erros
- [x] 3.3 Teste no carro pelo usuário: legibilidade em retrato e paisagem e mín/máx conferidos
