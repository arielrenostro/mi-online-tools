# Simulador de ECU para o software oficial

Responde como a ECU numa porta serial, para usar o `MasterInjection.exe` sem hardware. É diferente do
simulador do app (`frontend/src/live/simulator/`), que roda dentro do navegador.

## Preparo

Um par de portas COM virtuais, por exemplo o [com0com](https://sourceforge.net/projects/com0com/), com
`COM30 ↔ COM31`.

## Uso

No PowerShell do Windows, na raiz do projeto:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\ecu-simulator\simulador.ps1
```

No MasterInjection, escolha a porta `COM30` e clique em **Conectar**. Para parar o simulador, `Ctrl+C`.

Parâmetros opcionais: `-Porta` (COM31), `-Mapa` (CSV com os blocos; padrão, o mapa de demonstração do
app), `-RespostaD50` e `-Minutos` (30).

## O que ele faz

- `#D50`: responde a identificação. O formato que preenche Modelo e Versão no software é desconhecido.
- Pedido de bloco (`#X01`, `#I01`…): devolve o bloco do mapa, terminado em `;\r\n`.
- Gravação de um bloco conhecido: guarda em memória e devolve o eco.
- `#D04`: devolve o eco.
- Blocos que não estão no mapa ficam sem resposta.
- Não transmite dados ao vivo (`#D01`).

Nada é gravado em disco. Se redirecionar a saída para um arquivo, apague-o ao final.
