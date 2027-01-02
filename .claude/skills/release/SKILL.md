---
name: release
description: Use quando o usuário pedir /release, "commit e push com versão", "criar versão", "fechar versão" ou preparar um deploy. Faz commit, pergunta se precisa de versão nova (X.Y.Z), cria a tag, envia ao GitHub e gera a release. Não faz deploy.
---

# Release

Commit, push e versão. Invocar esta skill autoriza o commit e o push, não o deploy.

## 1. Conferir

```bash
git status --short && git branch --show-current && git fetch --tags origin && git status -sb | head -1
git describe --tags --abbrev=0    # última versão (pode não existir)
```

- Fora da `main`, ou `main` atrás do `origin`: pare e pergunte como seguir.
- Nunca inclua segredos (`.env`, credenciais, `settings.local.json`).
- Sem mudanças e sem commits desde a última tag: avise que não há o que publicar e pare.

## 2. Verificar

```bash
cd frontend && npm test && npm run build
```

Se falhar, mostre o erro e pare: sem commit, sem versão. Confira também se as specs acompanham o
código (regra do `CLAUDE.md`).

## 3. Commit

Commit das mudanças no padrão do repositório (`feat:`, `fix:`, `docs:`…, em inglês). Sem mudanças,
pule.

## 4. Perguntar — sempre

Pergunte com `AskUserQuestion` se precisa de versão nova, mesmo que a resposta pareça óbvia. Informe
a versão atual e o que mudou desde a última tag (`git log <tag>..HEAD --oneline`). Opções, com o
número resultante em cada uma e a recomendada primeiro:

| Opção | Quando |
|-------|--------|
| `Z` (1.2.3 → 1.2.4) | só correções e ajustes |
| `Y` (1.2.3 → 1.3.0) | funcionalidade nova |
| `X` (1.2.3 → 2.0.0) | quebra compatibilidade (dados salvos, formato de arquivo) |
| Sem versão nova | não vai haver deploy agora |

Sem nenhuma tag ainda, a versão proposta é `1.0.0`.

## 5a. Com versão nova

```bash
cd frontend && npm version X.Y.Z --no-git-tag-version
```

```bash
git add frontend/package.json frontend/package-lock.json
git commit -m "chore: release vX.Y.Z"
git tag -a vX.Y.Z -m "vX.Y.Z"
git push --atomic origin main vX.Y.Z
```

O push da tag dispara `.github/workflows/release.yml`, que cria a release no GitHub com os commits
desde a versão anterior. Confira em alguns segundos (o repositório precisa ser público para esta
consulta; se não responder, passe o link para o usuário conferir):

```bash
curl -s https://api.github.com/repos/arielrenostro/mi-online-tools/releases/tags/vX.Y.Z
```

## 5b. Sem versão nova

```bash
git push origin main
```

Avise que o `make deploy` ficará bloqueado até existir uma versão nova.

## 6. Relatar

Versão criada (ou nenhuma), o link da release, o que foi enviado e, se houver versão, que falta rodar `make deploy`.
Nunca rode o deploy sem o usuário pedir.
