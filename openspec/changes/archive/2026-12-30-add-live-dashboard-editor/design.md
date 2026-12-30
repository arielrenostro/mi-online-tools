## Objetivo

Deixar o motorista montar os próprios painéis no celular, como no `mi-dashboard-android`. É a
entrega E6 do `specs/live-roadmap.md`.

Referências de comportamento: capabilities `dashboard-management` e `dashboard-editing` do app
Android. Onde este documento não diz o contrário, vale o que está nelas.

## Objetivos e limites

**Entra:** lista de painéis (criar, renomear, reordenar, apagar), editor de um painel (adicionar,
mover, redimensionar, configurar e remover widgets; colunas e linhas da grade) e gravação no
aparelho.

**Fica de fora:** arrastar widgets (pode vir depois, como atalho), alarmes e sons (E7), exportar,
importar ou duplicar painéis.

**Não pode acontecer:** perder painéis num reload ou numa atualização do app; editar sem querer
enquanto dirige (a edição fica numa tela própria, fora dos Painéis); exigir conexão para editar.

## Caminhos considerados

| Caminho | Ganha | Perde |
|---|---|---|
| **A. Como o Android: tela própria, passo a passo e botões (escolhido)** | Mesmo comportamento; preciso em células pequenas | Mais toques para mover |
| B. Tela própria com arrastar | Mais rápido de ajustar | Mais código, disputa o toque com a rolagem, erra em grade densa |
| C. Editar na tela Painéis, com toque longo | Menos navegação, dados ao vivo | Conflita com o deslizar; só edita a orientação atual |

## Decisões do usuário

- Caminho A.
- Os três painéis padrão viram painéis comuns: podem ser mudados, renomeados e apagados.

## Comportamento

**Entrada.** A barra de título dos Painéis ganha "Editar painéis", que abre a lista (decisão minha:
o Android usa o menu "Mais", que aqui não existe). Funciona sem conexão.

**Lista.** Dois grupos, Retrato e Paisagem, na ordem do deslizar, com o ativo marcado. Criar (nome em
branco vira "Painel N") acrescenta no fim do grupo, torna o painel ativo e abre o editor. Cada linha
renomeia, sobe, desce, apaga (com confirmação) e abre o editor. Apagar o ativo passa o ativo ao
seguinte, ou ao anterior.

O painel novo começa sem widgets, com grade 2×3 em retrato e 3×2 em paisagem (decisão minha).

**Orientação sem painéis.** Os Painéis mostram um estado vazio com "Criar painel".

**Editor.** Cópia de trabalho: nada é gravado antes de "Salvar". Sair com mudanças pede confirmação,
inclusive pelo voltar do aparelho; recarregar a página mostra o aviso do navegador. Nome, grade,
salvar e apagar ficam na mesma barra do voltar. A prévia tem a proporção da orientação do painel,
mesmo com o aparelho na outra, e usa dados de demonstração, que cobrem todos os sinais oferecidos.

**Widget.** Toque numa célula vazia: tipo, tamanho, sinal e opções; voltar em qualquer passo descarta
o widget inteiro. Toque num widget: editar tamanho, editar widget ou remover (com confirmação). O
voltar do aparelho fecha o passo aberto antes de sair do editor.

**Padrões do widget novo.** Picos ligados; a cor de um sinal do gráfico é escolhida entre as `SERIES_COLORS` (decisão minha).

**Tamanho.** Botões mudam coluna, linha, largura e altura de um em um; o que sobreporia outro widget
ou sairia da grade fica desabilitado. O widget novo começa 1×1 na célula tocada.

**Grade.** Colunas de 1 a 8 e linhas de 1 a 12 (decisão minha; o Android não limita). Diminuir é
recusado se algum widget ficar de fora, e os que impedem são destacados.

**Tipos.** Valor, gauge, barra, gráfico e indicador. O indicador é um acréscimo sobre o editor do
Android, porque o painel "Instrumentos" já o usa. Trocar entre os quatro que não são gráfico mantém
sinal e opções; de ou para gráfico, as opções zeram e os sinais passam até onde couberem.

**Sinais.** Todos os do `signalRegistry`, na ordem de exibição de `SIGNAL_GROUPS`. Um sinal que a
Master não entrega mostra "--". O mesmo sinal pode estar em vários widgets.

**Opções.** Valor, gauge e barra: mínimo, máximo, limite baixo, limite alto, casas (0 a 3) e picos.
Indicador: casas. Gráfico: picos e, por sinal, mínimo, máximo, casas e cor; de 1 a 7 sinais (o número
de cores de `SERIES_COLORS`). Todo campo tem rótulo. Mínimo tem de ser menor que o máximo efetivo.

**Campo em branco (diferente do Android).** O Android preenche mín/máx com os do sinal ao escolhê-lo.
Aqui os campos ficam vazios e mostram o padrão como dica, para o widget continuar seguindo a "Faixa
dos sinais" de Ajustes. Trocar o sinal limpa mín, máx, limites e casas. Limite vazio é sem limite até
o E7 (no Android ele herda o do alarme).

## Gravação

Os documentos (`DashboardDoc`, o mesmo de hoje) vão para a `dashboardStore`, em `localStorage`.
Enquanto o usuário não mudar nada, valem os padrões do código. Depois da primeira mudança vale a
lista gravada, mesmo vazia: os padrões não voltam. Na leitura, painel ou widget inválido é
descartado sem derrubar os demais, e nomes antigos de sinais passam por `canonicalSignalName`.
O editor só abre depois que a sessão terminou de restaurar. Um endereço de painel que não existe
volta para a lista.

## Organização

- `live/dashboard/`: operações puras sobre os documentos (sobreposição, tamanho, grade, ordem, ativo,
  validação e saneamento).
- `features/live/dashboard/editor/`: lista, editor e passos. A prévia reaproveita `DashboardGrid`.
- Rotas `/telemetria/paineis/gerenciar` e `/telemetria/paineis/editar/:id`, com título e voltar em
  `utils/navigation.ts`.
- Specs: `live-dashboard` (deixa de proibir a edição), `app-shell`, `session-persistence`, uma
  capability nova para a edição, `specs/live-roadmap.md` e os dois `CLAUDE.md`.
- Nenhuma dependência nova.

## Testes

Vitest para as operações puras e a store: sobreposição e limites, diminuir a grade, reatribuição do
ativo, padrões antes e depois da primeira mudança, documento inválido. Verificação visual nas duas
orientações.

## A critério de quem implementa

Desenho das folhas e botões, textos curtos, como a barra de título recebe os controles do editor e
como se geram os ids.
