/** Cabeçalho e formato do CSV do app Android (`DatalogCsv.HEADER`), para os arquivos serem intercambiáveis. */
export const CSV_HEADER = 'Timestamp;Event;Mess 1;RPM;MAP;Boost;Load %;Idle;Lambda 1;Inj. Pulse;' +
  'Inj. Utiliz.;VE Value;Ign. Adv.;Knock;A/C Input;Start Input;Outputs 1;Outputs 2;Lambda 2;Mess 2;' +
  'Batt Volt.;CLT;IAT;Inj. DT;Ign. Dwell;KM/H;Lambda Loop;Lambda Target;Lambda Corr;Strobo Angle;' +
  'Turbo Target;ACC %;ACP %;dACC %;0;0'

const two = (n: number) => String(n).padStart(2, '0')

/** Nome com a data e a hora locais do início; `taken` são os nomes já usados. */
export function recordingFileName(startedAt: number, simulated: boolean, taken: string[]): string {
  const d = new Date(startedAt)
  const base = `master_android_log_file_${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}` +
    `_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}${simulated ? '_simulador' : ''}`
  let name = `${base}.csv`
  for (let i = 1; taken.includes(name); i++) name = `${base}_${i}.csv`
  return name
}

/** Junta o último `#D01` ao `#D02` seguinte numa linha do CSV; quadro sem par é descartado. */
export function createFramePairer() {
  let first: string | null = null
  return {
    push(line: string, at: number): string | null {
      if (line.startsWith('#D01;')) { first = line; return null }
      if (!line.startsWith('#D02;') || first === null) return null
      const row = `${at};;${first};${line}`
      first = null
      return row
    },
    reset() { first = null },
  }
}
