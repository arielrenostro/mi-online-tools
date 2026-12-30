# Design

## Context

`ConnectionHelp.tsx` é um componente estático. É renderizado só na `EcuPage`. A fonte do texto é a seção "Configurar a CA nos aparelhos" do
`firmware/README.md` do `mi-wifi-bridge`.

## Goals / Non-Goals

**Goals:** texto correto e curto, legível no celular.

**Non-Goals:** ver "Fora do escopo" na proposta.

## Decisions

- **Três `<details>`, sem detectar a plataforma.** Detectar pelo user agent é frágil (iPad se
  apresenta como Mac) e quem instala pode estar lendo para outro aparelho. "Computador" tem dois
  subtítulos, Windows e Linux, sem aninhar outro nível de `<details>`.
- **Texto no próprio componente**, sem buscar o README do bridge: a ajuda precisa funcionar offline.
- **Passos resumidos** em relação ao README, mantendo todos os avisos que mudam o resultado.
- **Comandos em bloco com "Copiar"**, reaproveitando o comportamento já usado no endereço da CA,
  extraído para um pequeno componente local.

## Risks / Trade-offs

- [O texto do bridge mudar e o app ficar para trás] → a proposta registra o commit de origem.
- [Cartão longo] → seções recolhidas por padrão.
