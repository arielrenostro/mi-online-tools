# Design

## Context

Ver `proposal.md`. O contrato com o ESP32 é o ADR 0001 do `mi-wifi-bridge`; a página
`frontend/prototipo/index.html` de lá já exercita o fluxo completo. O app é um PWA React + Zustand,
hoje feito para desktop e sem nenhum código de rede.

## Goals / Non-Goals

**Goals:** camada de conexão que o E2 (telemetria) e o E5 (gravação) usem sem mudanças, testável sem
hardware.

**Non-Goals:** interpretar os bytes da Master na aplicação (E2); persistir qualquer dado da conexão
(o último dispositivo já fica no ESP32).

## Decisions

1. **Camadas.** `transporte` (WebSocket real ou simulador, mesma interface: enviar texto, enviar
   binário, eventos de abrir, mensagem e fechar) → `cliente da ponte` (TypeScript puro: protocolo,
   reconexão, sinal de vida) → `store` Zustand → telas. O cliente vive fora do React, para a
   conexão sobreviver à troca de seção. Os bytes binários são expostos como fluxo, sem assumir
   fronteiras de quadro, para o E2.
2. **Reconexão do WebSocket.** Nova tentativa 2 s após fechar ou falhar. Uma tentativa sem abrir em
   5 s é abandonada e conta como falha. Código `4000` não reconecta.
3. **Sinal de vida.** O ADR não tem ping e um WiFi perdido pode deixar o socket "aberto". O app
   envia `get_state` (aceito em todos os estados) a cada 3 s; sem nenhuma mensagem em 8 s, fecha e
   reconecta. Alternativa descartada: ping no firmware, que mudaria o contrato. Como `get_state`
   reenvia `state` e `pair_request`, o tratamento desses eventos é idempotente: não limpa o PIN
   digitado nem a lista de busca sem mudança de estado.
4. **Sair não desconecta.** O app nunca envia `disconnect` por conta própria: o comando impede o
   ESP32 de reconectar mesmo depois de reiniciar.
5. **Camada de bloqueio.** Cobre o conteúdo da seção, não a barra do topo, para o usuário poder ir
   a outra tela. Tem sempre uma saída: "Cancelar" (para as tentativas de WebSocket) ou
   "Desconectar" (envia `disconnect`, durante `connecting` e `reconnecting` da Master).
6. **Card de ajuda.** Fica sempre visível na seção. O navegador não informa o motivo da falha,
   então o card lista rede WiFi e certificado juntos, e só o título muda quando uma tentativa falha. Passos: baixar `http://192.168.4.1/ca.crt`; no iPhone instalar o perfil e
   ativar a confiança total em Geral → Sobre → Ajustes de Confiança de Certificados; no Android
   instalar como certificado de CA; conferir em `https://192.168.4.1/`. O card mostra também o
   endereço com botão de copiar.
7. **Tela ligada.** Screen Wake Lock API, pedida ao começar a conectar, mantida durante as reconexões,
   liberada ao cancelar, no `4000` ou em versão incompatível, e pedida de novo quando a página volta a ficar visível. Sem suporte, o app avisa e segue funcionando.
8. **Simulador no navegador**, e não um servidor local: funciona no celular e offline. Imita a
   ponte (estados, busca com três dispositivos, um deles sem nome, pareamento por PIN `1234`) e a Master (`#D50`, `#D01`
   inicia e `#D00` para o envio). Reproduz o log do modo demonstração do Android, carregado sob
   demanda como parte do bundle (entra no precache). Cada linha vira os quadros `#D01` e `#D02`;
   o intervalo segue a coluna `Timestamp` quando existe e é de 100 ms quando não.
9. **Nome da rede** em uma única constante no app.

## Risks / Trade-offs

- Link `http://` a partir do PWA instalado no iPhone pode não abrir a instalação do perfil →
  endereço copiável para abrir no Safari; conferir no aparelho.
- Chrome pode pedir permissão de acesso à rede local → conferir no Android; a falha cai no card.
- Wake Lock no iOS exige 16.4 (Safari) ou 18.4 (app instalado) → aviso quando indisponível.
- Sem o carro, o simulador pode divergir do firmware → validar na placa é uma tarefa própria.
