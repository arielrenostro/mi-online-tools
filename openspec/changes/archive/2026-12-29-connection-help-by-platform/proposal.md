# Proposal

## Why

A ajuda de conexão só cobre iPhone e Android, de forma resumida, e não diz nada para computador.
O `mi-wifi-bridge` passou a documentar a instalação da CA por sistema (`firmware/README.md`,
commit `58d428d`), com passos e avisos que evitam as falhas mais comuns.

## What Changes

- O cartão de ajuda separa as instruções em **iPhone e iPad**, **Android** e **Computador**
  (Windows e Linux), cada uma recolhível.
- Os passos comuns (entrar na rede, baixar a CA por `http`, instalar, fechar e abrir o navegador,
  conferir em `https`) ficam fora das seções por plataforma.
- Entram os avisos do bridge: confiança total no iPhone, bloqueio de tela e Firefox no Android,
  exceção de segurança já aceita, Firefox no computador.
- Windows e Linux mostram o comando `certutil`, com botão de copiar.
- A linha do `README.md` que cita só iPhone e Android passa a incluir o computador.

### Fora do escopo

macOS (o bridge não o documenta), detectar a plataforma do aparelho e mudar o firmware ou o
endereço da CA.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities
- `live-connection`: o requisito da ajuda de conexão passa a exigir instruções por plataforma,
  inclusive computador.

## Impact

- `frontend/src/features/live/ConnectionHelp.tsx` (usado na tela ECU).
- `README.md`.
