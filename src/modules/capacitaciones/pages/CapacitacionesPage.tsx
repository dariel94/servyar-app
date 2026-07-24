import CapacitacionesTab from '../components/CapacitacionesTab'
import PageHeader from '../../../components/ui/PageHeader'
import { GraduationCap } from 'lucide-react'

export default function CapacitacionesPage() {
  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader Icon={GraduationCap} title="Capacitaciones" subtitle="Registro, asistentes y comprobantes de formación" />
      <CapacitacionesTab />
    </div>
  )
}
