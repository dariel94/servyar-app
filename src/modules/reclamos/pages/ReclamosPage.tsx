import ReclamosTab from '../components/ReclamosTab'
import PageHeader from '../../../components/ui/PageHeader'
import { MessageSquareWarning } from 'lucide-react'

export default function ReclamosPage() {
  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader Icon={MessageSquareWarning} title="Reclamos" subtitle="Seguimiento de solicitudes, responsables y resolución" />
      <ReclamosTab />
    </div>
  )
}
