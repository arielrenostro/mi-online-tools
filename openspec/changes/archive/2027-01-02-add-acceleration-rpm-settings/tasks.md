# Tasks

## 1. Campos, CSV e estado

- [x] 1.1 Descrever os campos, com conversão e validação (`map-settings`); testes com as linhas do mapa de exemplo, limites e passo de 20 us
- [x] 1.2 Ler os grupos no parser e exportar só as posições mapeadas; testes provam que o resto das linhas não muda e que nada é preenchido
- [x] 1.3 Referências, edição, desfazer/refazer, importar e copiar no `mapStore`; testes do store
- [x] 1.4 Persistir e restaurar, derivando os grupos de mapas antigos; testes de restauração

## 2. ECU e simulador

- [x] 2.1 Simulador responde `#X01`, `#X02` e `#X05`, com um único `#X02` para fase e ajustes; teste de que a fase sobrevive
- [x] 2.2 Ler por grupo, no "Ler tudo" e no "Copiar tudo para edição"; testes com linha faltando
- [x] 2.3 Gravar com leitura dupla, validação, eco e releitura, também no "Gravar tudo"; testes: nada é gravado se uma linha falha, outras posições preservadas, sem `#D04`

## 3. Telas

- [x] 3.1 Campo com unidade, erro no próprio campo e "ref"; teste do componente
- [x] 3.2 Aba Ac. Rápida com os gráficos das rampas; conferir no navegador, em largura de celular e de computador
- [x] 3.3 Aba Rotação com tabela e gráfico da lenta; conferir no navegador nas duas larguras
- [x] 3.4 Rotas, abas roláveis, guard, atalhos de desfazer e última aba; testes de navegação
- [x] 3.5 Aba Geral e diálogo de importação com os dois grupos; testes de importação

## 4. Regras do projeto e verificação

- [x] 4.1 `CLAUDE.md`: exceção de erro no campo e specs novas no índice; apagar a memória `erro-no-proprio-campo`
- [x] 4.2 Atualizar `.claude/skills/master-injection/mapa-csv.md` com a unidade `‰/s`; conferir o texto
- [x] 4.3 `npm test`, build e o fluxo completo no simulador (importar, editar, gravar, reler, exportar)
