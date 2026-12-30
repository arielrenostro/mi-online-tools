import { NavCard } from '@/components/ui/NavCard'

export default function TelemetryPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4">
      <NavCard to="/telemetria/paineis" icon="gauge" title="Painéis" description="Telemetria em tempo real" />
      <NavCard to="/telemetria/gravacoes" icon="telemetry" title="Gravações" description="Gravações de telemetria em CSV" />
      <NavCard to="/datalog" icon="chart" title="Datalog" description="Importar e analisar os logs gravados" />
      <NavCard to="/telemetria/alarmes" icon="alarm" title="Alarmes" description="Avisos na tela e por som" />
    </div>
  )
}
