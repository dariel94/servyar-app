import { useState } from 'react'
import { ArrowLeft, ArrowDownToLine, ArrowUpFromLine, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHeader from '../../../../components/ui/PageHeader'
import ContentPanel from '../../../../components/ui/ContentPanel'
import EmptyState from '../../../../components/ui/EmptyState'
import MetricCard from '../../../../components/ui/MetricCard'
import Toolbar from '../../../../components/ui/Toolbar'
import DataTable, { type ColDef } from '../../../../components/ui/DataTable'
import StatusPill from '../../../../components/ui/StatusPill'
import {
  useCreateMovimientoMaterial,
  useMaterialesByServicio,
  useMovimientosMateriales,
} from '../hooks/useMateriales'
import type { MovimientoMaterial, TipoMovimientoMaterial } from '../types'
import { formatDateShort } from '../../../../utils/format'

const TIPO_LABEL: Record<TipoMovimientoMaterial, string> = {
  entrada: 'Entrada', consumo: 'Consumo', ajuste: 'Ajuste', devolucion: 'Devolución',
}

const COLS: ColDef<MovimientoMaterial>[] = [
  { key: 'fecha', header: 'Fecha', width: 120, sortable: true, render: movimiento => formatDateShort(movimiento.fecha) },
  { key: 'material', header: 'Material', sortable: true, render: movimiento => <span className="font-medium text-fg">{movimiento.expand?.material?.nombre ?? 'Material'}</span> },
  {
    key: 'tipo', header: 'Tipo', width: 130,
    render: movimiento => <StatusPill variant={movimiento.tipo === 'entrada' || movimiento.tipo === 'devolucion' ? 'ok' : 'warn'}>{TIPO_LABEL[movimiento.tipo] ?? movimiento.tipo}</StatusPill>,
  },
  {
    key: 'cantidad', header: 'Cantidad', width: 120,
    render: movimiento => {
      const entrada = movimiento.tipo === 'entrada' || movimiento.tipo === 'devolucion'
      return <span className={`font-tabular font-semibold ${entrada ? 'text-ok-fg' : 'text-warn-fg'}`}>{entrada ? '+' : '−'}{movimiento.cantidad}</span>
    },
  },
  { key: 'motivo', header: 'Motivo', render: movimiento => <span className="block max-w-80 truncate text-fg-muted">{movimiento.motivo || '—'}</span> },
]

export default function MovimientosMaterialesPage() {
  const [params] = useSearchParams()
  const servicioId = params.get('servicio') ?? ''
  const { data: materiales = [] } = useMaterialesByServicio(servicioId)
  const { data: movimientos = [], isLoading } = useMovimientosMateriales(servicioId)
  const create = useCreateMovimientoMaterial(servicioId)
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<'todos' | TipoMovimientoMaterial>('todos')
  const count = (tipo: TipoMovimientoMaterial) => movimientos.filter(movimiento => movimiento.tipo === tipo).length
  const filtered = movimientos.filter(movimiento =>
    (filtro === 'todos' || movimiento.tipo === filtro)
    && (!search || `${movimiento.expand?.material?.nombre ?? ''} ${movimiento.motivo}`.toLowerCase().includes(search.toLowerCase())),
  )

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fd = new FormData(event.currentTarget)
    create.mutate({
      servicio: servicioId,
      material: String(fd.get('material') ?? ''),
      tipo: String(fd.get('tipo') ?? '') as TipoMovimientoMaterial,
      cantidad: Number(fd.get('cantidad') ?? 0),
      fecha: String(fd.get('fecha') ?? ''),
      motivo: String(fd.get('motivo') ?? ''),
    }, { onSuccess: () => event.currentTarget.reset() })
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <PageHeader
        Icon={ArrowDownToLine}
        title="Movimientos de materiales"
        count={movimientos.length}
        subtitle="Entradas, consumos, ajustes y devoluciones del servicio"
        actions={
          <Link to="/deposito" className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover">
            <ArrowLeft size={16} />
          </Link>
        }
      />

      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-6 lg:px-6">
        {!servicioId ? (
          <EmptyState Icon={ArrowDownToLine} title="Seleccioná un servicio desde Depósito" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <MetricCard Icon={ArrowDownToLine} label="Entradas" value={count('entrada')} tone="ok" />
              <MetricCard Icon={ArrowUpFromLine} label="Consumos" value={count('consumo')} tone="warn" />
              <MetricCard Icon={RotateCcw} label="Devoluciones" value={count('devolucion')} tone="ok" />
              <MetricCard Icon={SlidersHorizontal} label="Ajustes" value={count('ajuste')} tone="off" />
            </div>
            <ContentPanel>
              <div className="border-b border-ui-divider px-4 py-3">
                <p className="text-[13px] font-semibold text-fg">Registrar movimiento</p>
                <p className="text-[11px] text-fg-muted">Actualiza automáticamente el stock del material.</p>
              </div>
              <form onSubmit={handleSubmit} className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
                <Field label="Material">
                  <select name="material" required className={INPUT_CLASS} defaultValue="">
                    <option value="" disabled>Seleccionar material…</option>
                    {materiales.map(material => <option key={material.id} value={material.id}>{material.nombre}</option>)}
                  </select>
                </Field>
                <Field label="Tipo">
                  <select name="tipo" required className={INPUT_CLASS} defaultValue="consumo">
                    <option value="entrada">Entrada</option><option value="consumo">Consumo</option>
                    <option value="ajuste">Ajuste de salida</option><option value="devolucion">Devolución</option>
                  </select>
                </Field>
                <Field label="Cantidad"><input name="cantidad" type="number" min="0.01" step="0.01" required className={INPUT_CLASS} /></Field>
                <Field label="Fecha"><input name="fecha" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className={INPUT_CLASS} /></Field>
                <button type="submit" disabled={create.isPending} className="h-10 rounded-xl bg-brand text-sm font-semibold text-white disabled:opacity-60">
                  {create.isPending ? 'Registrando…' : 'Registrar'}
                </button>
                <Field label="Motivo u observación" className="sm:col-span-2 lg:col-span-5">
                  <input name="motivo" className={INPUT_CLASS} />
                </Field>
              </form>
            </ContentPanel>

            <ContentPanel className="flex min-h-[320px] flex-col">
              <Toolbar search={search} onSearch={setSearch} searchPlaceholder="Buscar material o motivo…"
                segments={[
                  { value: 'todos', label: `Todos (${movimientos.length})` },
                  { value: 'entrada', label: `Entradas (${count('entrada')})` },
                  { value: 'consumo', label: `Consumos (${count('consumo')})` },
                  { value: 'devolucion', label: `Devoluciones (${count('devolucion')})` },
                  { value: 'ajuste', label: `Ajustes (${count('ajuste')})` },
                ]}
                activeSegment={filtro} onSegment={value => setFiltro(value as 'todos' | TipoMovimientoMaterial)}
              />
              <div className="divide-y divide-ui-divider lg:hidden">
                {!isLoading && filtered.length === 0 && <EmptyState Icon={ArrowDownToLine} title="No hay movimientos para los filtros seleccionados" />}
                {filtered.map(movimiento => {
                  const entrada = movimiento.tipo === 'entrada' || movimiento.tipo === 'devolucion'
                  return (
                    <div key={movimiento.id} className="flex items-center gap-3 px-4 py-3">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${entrada ? 'bg-ok-bg text-ok-fg' : 'bg-warn-bg text-warn-fg'}`}>
                        {entrada ? <ArrowDownToLine size={15} /> : <ArrowUpFromLine size={15} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-fg">
                          {movimiento.expand?.material?.nombre ?? 'Material'}
                        </p>
                        <p className="text-[11px] text-fg-muted">
                          {formatDateShort(movimiento.fecha)} · {movimiento.tipo}
                        </p>
                      </div>
                      <span className={`font-tabular text-sm font-semibold ${entrada ? 'text-ok-fg' : 'text-warn-fg'}`}>
                        {entrada ? '+' : '−'}{movimiento.cantidad}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="hidden min-h-0 flex-1 flex-col lg:flex">
                <DataTable cols={COLS} rows={filtered} loading={isLoading} emptyMessage="No hay movimientos para los filtros seleccionados" className="flex-1" />
              </div>
            </ContentPanel>
          </>
        )}
      </div>
    </div>
  )
}

const INPUT_CLASS = 'h-10 rounded-xl border border-ui-border bg-surface px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-brand'

function Field({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
  return <label className={`text-xs text-fg-muted ${className}`}>{label}<span className="mt-1.5 block">{children}</span></label>
}
