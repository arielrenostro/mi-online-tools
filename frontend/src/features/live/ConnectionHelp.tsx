import { useState } from 'react'
import { useLiveStore } from '@/store/liveStore'
import { BRIDGE_CA_URL, BRIDGE_HTTPS_CHECK_URL, BRIDGE_WIFI_NAME } from '@/live/protocol'

const linkClass = 'text-accent underline hover:text-accent-hover'

/**
 * Só aparece sem conexão com a ponte. O navegador não informa por que o WebSocket falhou: a ajuda cobre a rede e
 * o certificado juntos, e só o título muda quando uma tentativa falha.
 */
export function ConnectionHelp() {
  const failed = useLiveStore(s => s.failed)
  const link   = useLiveStore(s => s.link)
  const [copied, setCopied] = useState(false)

  if (link === 'open') return null

  return (
    <div className="w-full rounded-xl border border-amber-700/60 bg-gray-900 p-4 text-left text-sm text-gray-300">
      <h2 className="font-semibold text-amber-400">{failed ? 'Não foi possível conectar' : 'Como conectar'}</h2>
      <ol className="mt-2 list-decimal space-y-2 pl-5">
        <li>Entre na rede WiFi <strong className="text-gray-100">{BRIDGE_WIFI_NAME}</strong>.</li>
        <li>
          Instale o certificado, uma vez só:
          <a href={BRIDGE_CA_URL} target="_blank" rel="noopener"
             className="mt-2 block rounded-lg bg-accent py-2 text-center font-medium text-surface hover:bg-accent-hover">
            Baixar certificado
          </a>
          <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
            <code className="break-all">{BRIDGE_CA_URL}</code>
            <button
              onClick={() => { void navigator.clipboard?.writeText(BRIDGE_CA_URL).then(() => setCopied(true)) }}
              className="flex-shrink-0 rounded border border-gray-600 px-2 py-0.5 hover:border-gray-400"
            >
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </li>
      </ol>
      <details className="mt-3 text-gray-400">
        <summary className="cursor-pointer text-gray-300">Como instalar no iPhone</summary>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          <li>Baixe o certificado. Se nada acontecer, copie o endereço e abra no Safari.</li>
          <li>Em Ajustes, toque em "Perfil Baixado" e instale.</li>
          <li>Em Ajustes → Geral → Sobre → Ajustes de Confiança de Certificados, ative a confiança total.</li>
        </ol>
      </details>
      <details className="mt-2 text-gray-400">
        <summary className="cursor-pointer text-gray-300">Como instalar no Android</summary>
        <p className="mt-1">
          Baixe o certificado e, nas configurações de segurança, escolha instalar um certificado de CA
          e selecione o arquivo baixado.
        </p>
      </details>
      <p className="mt-3 text-xs text-gray-400">
        Para conferir, abra <a href={BRIDGE_HTTPS_CHECK_URL} target="_blank" rel="noopener" className={linkClass}>{BRIDGE_HTTPS_CHECK_URL}</a>:
        deve aparecer "certificado aceito".
      </p>
    </div>
  )
}
