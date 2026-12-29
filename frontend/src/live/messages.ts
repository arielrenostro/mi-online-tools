/** Texto para cada código de `error` da ponte (ADR 0001); o `message` dela é só diagnóstico. */
const ERROR_MESSAGES: Record<string, string> = {
  invalid_message:  'A ponte não entendeu o comando.',
  invalid_state:    'A ponte não aceita essa ação agora.',
  frame_too_large:  'Um envio passou do tamanho aceito pela ponte.',
  scan_failed:      'Não foi possível iniciar a busca.',
  connect_failed:   'Não foi possível conectar ao dispositivo. Confira se ele está ligado e perto.',
  spp_not_found:    'O dispositivo não oferece comunicação serial (SPP). Escolha a Master.',
  pairing_failed:   'O pareamento falhou. Confira o PIN.',
  pairing_rejected: 'Pareamento recusado.',
  pairing_timeout:  'O tempo para parear acabou.',
  not_connected:    'Nenhum dispositivo conectado.',
  buffer_overflow:  'A ponte descartou dados por estar sobrecarregada.',
  internal:         'Erro interno da ponte.',
}

export function errorMessage(code: string): string {
  return ERROR_MESSAGES[code] ?? `Erro da ponte (${code}).`
}
