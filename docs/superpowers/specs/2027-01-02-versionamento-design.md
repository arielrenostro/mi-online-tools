# Versionamento com tags e atalho `/release`

## Intenção
Versionar a aplicação em `X.Y.Z`. Todo deploy novo exige uma versão nova.

## Abordagens
- **Skill `/release` + trava no `make deploy` (escolhida):** o atalho cuida do commit, push e versão; a trava impede publicar sem versão nova.
- **Só o atalho:** mais simples, mas um `make deploy` direto repetiria a versão.

## Decisões
- `/release` faz o commit, **pergunta se precisa de versão nova** (sugere X, Y ou Z), grava em `frontend/package.json`, cria a tag `vX.Y.Z` e faz o push. Não faz deploy.
- Primeira tag: `v1.0.0`.
- `make deploy` exige: tudo commitado, tag `v<versão>` no HEAD e no GitHub, versão diferente da publicada (`version.txt` no bucket, enviado por último).
- A tela Ajustes mostra a versão junto da data de compilação.

## Plano
1. `tools/release/check-deploy.sh` (+ teste com `aws` falso) e `Makefile`.
2. `__APP_VERSION__` no build e em Ajustes; specs e docs.
3. `.claude/skills/release/SKILL.md`.
4. Testes, build e trava conferidos.
