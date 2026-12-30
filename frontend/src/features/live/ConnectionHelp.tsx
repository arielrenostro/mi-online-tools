import { useState } from 'react'
import { useLiveStore } from '@/store/liveStore'
import { BRIDGE_CA_URL, BRIDGE_HTTPS_CHECK_URL, BRIDGE_WIFI_NAME } from '@/live/protocol'

const linkClass = 'text-accent underline hover:text-accent-hover'

const CA_FILE = 'mi-wifi-bridge-ca.crt'
const WINDOWS_COMMAND = `certutil -user -addstore Root ${CA_FILE}`
const LINUX_COMMAND = `mkdir -p ~/.pki/nssdb
certutil -d sql:$HOME/.pki/nssdb -A -t "C,," -n "mi-wifi-bridge CA" -i ${CA_FILE}`

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => { void navigator.clipboard?.writeText(text).then(() => setCopied(true)) }}
      className="flex-shrink-0 rounded border border-gray-600 px-2 py-0.5 text-xs text-gray-300 hover:border-gray-400"
    >
      {copied ? 'Copiado' : 'Copiar'}
    </button>
  )
}

function Command({ text }: { text: string }) {
  return (
    <div className="mt-1 flex items-start gap-2 rounded-lg bg-gray-950 p-2">
      <code className="min-w-0 flex-1 whitespace-pre-wrap break-words text-xs text-gray-300">{text}</code>
      <CopyButton text={text} />
    </div>
  )
}

/**
 * Só aparece sem conexão com a ponte. O navegador não informa por que o WebSocket falhou: a ajuda cobre a rede e
 * o certificado juntos, e só o título muda quando uma tentativa falha.
 */
export function ConnectionHelp() {
  const failed = useLiveStore(s => s.failed)
  const link   = useLiveStore(s => s.link)

  if (link === 'open') return null

  return (
    <div className="w-full rounded-xl border border-amber-700/60 bg-gray-900 p-4 text-left text-sm text-gray-300">
      <h2 className="font-semibold text-amber-400">{failed ? 'Não foi possível conectar' : 'Como conectar'}</h2>
      <ol className="mt-2 list-decimal space-y-2 pl-5">
        <li>Entre na rede WiFi <strong className="text-gray-100">{BRIDGE_WIFI_NAME}</strong>.</li>
        <li>
          Baixe o certificado:
          <a href={BRIDGE_CA_URL} target="_blank" rel="noopener"
             className="mt-2 block rounded-lg bg-accent py-2 text-center font-medium text-surface hover:bg-accent-hover">
            Baixar certificado
          </a>
          <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
            <code className="break-all">{BRIDGE_CA_URL}</code>
            <CopyButton text={BRIDGE_CA_URL} />
          </div>
        </li>
        <li>Instale como confiável, uma vez só, seguindo o seu aparelho abaixo.</li>
        <li>
          Feche e abra o navegador e acesse{' '}
          <a href={BRIDGE_HTTPS_CHECK_URL} target="_blank" rel="noopener" className={linkClass}>{BRIDGE_HTTPS_CHECK_URL}</a>:
          deve aparecer "certificado aceito", sem nenhum aviso.
        </li>
      </ol>
      <p className="mt-2 text-xs text-gray-400">
        Se você já aceitou um aviso de conexão não segura, apague antes os dados do site no navegador.
      </p>

      <details className="mt-3 text-gray-400">
        <summary className="cursor-pointer text-gray-300">iPhone e iPad</summary>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          <li>Baixe pelo Safari e permita o download do perfil. Se nada acontecer, copie o endereço e abra no Safari.</li>
          <li>Em Ajustes, toque em "Perfil Baixado" (ou em Geral → VPN e Gerenciamento de Dispositivo) e instale.</li>
          <li>
            Em Ajustes → Geral → Sobre → Ajustes de Confiança de Certificado, ligue a chave de "mi-wifi-bridge CA".
            Sem este passo o HTTPS continua sem confiança.
          </li>
        </ol>
        <p className="mt-1">Para apagar um aviso já aceito: Ajustes → Safari → Avançado → Dados dos Sites.</p>
      </details>
      <details className="mt-2 text-gray-400">
        <summary className="cursor-pointer text-gray-300">Android</summary>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          <li>
            Em Configurações, procure por "Certificado CA" (em geral Segurança → Criptografia e credenciais →
            Instalar um certificado → Certificado CA).
          </li>
          <li>Confirme o aviso e escolha o arquivo baixado.</li>
        </ol>
        <p className="mt-1">
          Algumas versões exigem bloqueio de tela. Use o Chrome: o Firefox para Android não usa este certificado.
        </p>
      </details>
      <details className="mt-2 text-gray-400">
        <summary className="cursor-pointer text-gray-300">Computador</summary>
        <p className="mt-1">Rode o comando na pasta do arquivo baixado.</p>
        <h3 className="mt-2 font-medium text-gray-300">Windows</h3>
        <p>No PowerShell, confirmando o aviso (vale para Chrome e Edge):</p>
        <Command text={WINDOWS_COMMAND} />
        <h3 className="mt-2 font-medium text-gray-300">Linux</h3>
        <p>Para Chrome e Chromium (no Ubuntu e no Debian, instale antes o pacote libnss3-tools):</p>
        <Command text={LINUX_COMMAND} />
        <p className="mt-2">
          No Firefox, se o aviso continuar, importe o arquivo em Configurações → Privacidade e segurança →
          Certificados → Ver certificados → Autoridades, marcando a confiança para sites.
        </p>
      </details>
    </div>
  )
}
