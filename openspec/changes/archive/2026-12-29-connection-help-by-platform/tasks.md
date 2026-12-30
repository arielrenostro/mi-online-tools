# Tasks

## 1. Ajuda de conexão

- [x] 1.1 Reescrever `ConnectionHelp.tsx` com os passos comuns e as seções "iPhone e iPad", "Android" e "Computador" (Windows e Linux), conforme a spec; conferir cada cenário contra o `firmware/README.md` do `mi-wifi-bridge`
- [x] 1.2 Extrair o botão "Copiar" e usá-lo no endereço da CA e nos dois comandos `certutil`; verificar que cada botão copia o próprio texto e mostra "Copiado" sozinho
- [x] 1.3 Atualizar o passo do certificado no `README.md`; verificar que ele cita iPhone, Android e computador

## 2. Verificação

- [x] 2.1 Rodar `npm test` e `npm run build` em `frontend/`
- [x] 2.2 Conferir no navegador, em 360×640 e desktop, o cartão na tela ECU, sem rolagem horizontal da página com os comandos abertos
- [x] 2.3 Rodar `openspec validate --all`
