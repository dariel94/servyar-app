import { Navigate, Routes, Route } from 'react-router-dom'
import AuthGuard from './components/AuthGuard'
import AdminGuard from './components/AdminGuard'
import OperarioGuard from './components/OperarioGuard'
import AppShell from './components/layout/AppShell'
import LoginPage from './pages/LoginPage'
import OlvideContrasenaPage from './pages/OlvideContrasenaPage'
import RestablecerContrasenaPage from './pages/RestablecerContrasenaPage'
import HomePage from './pages/HomePage'
import PersonalPage from './modules/personal/pages/PersonalPage'
import LegajoPage from './modules/personal/pages/LegajoPage'
import EmpleadoFormPage from './modules/personal/pages/EmpleadoFormPage'
import ClientesPage from './modules/clientes/pages/ClientesPage'
import ClienteDetailPage from './modules/clientes/pages/ClienteDetailPage'
import ClienteFormPage from './modules/clientes/pages/ClienteFormPage'
import ServiciosPage from './modules/servicios/pages/ServiciosPage'
import ServicioDetailPage from './modules/servicios/pages/ServicioDetailPage'
import ServicioFormPage from './modules/servicios/pages/ServicioFormPage'
import SupervisionPage from './modules/supervision/pages/SupervisionPage'
import DepositoPage    from './modules/deposito/pages/DepositoPage'
import MaquinasPage      from './modules/deposito/maquinas/pages/MaquinasPage'
import MaquinaFormPage   from './modules/deposito/maquinas/pages/MaquinaFormPage'
import MaquinaDetailPage from './modules/deposito/maquinas/pages/MaquinaDetailPage'
import HerramientasPage from './modules/deposito/herramientas/pages/HerramientasPage'
import MovimientosMaterialesPage from './modules/deposito/materiales/pages/MovimientosMaterialesPage'
import MaterialesPage  from './modules/deposito/materiales/pages/MaterialesPage'
import MaterialFormPage from './modules/deposito/materiales/pages/MaterialFormPage'
import PedidosPage     from './modules/deposito/materiales/pages/PedidosPage'
import PedidoFormPage  from './modules/deposito/materiales/pages/PedidoFormPage'
import PedidoDetailPage from './modules/deposito/materiales/pages/PedidoDetailPage'
import UsuariosPage from './modules/usuarios/pages/UsuariosPage'
import UsuarioFormPage from './modules/usuarios/pages/UsuarioFormPage'
import ConfiguracionPage from './modules/configuracion/pages/ConfiguracionPage'
import AsistenciaPage from './modules/asistencia/pages/AsistenciaPage'
import PedidosOperarioPage from './modules/deposito/materiales/pages/PedidosOperarioPage'
import PerfilPage from './pages/PerfilPage'
import PresupuestosPage      from './modules/presupuestos/pages/PresupuestosPage'
import PresupuestoFormPage   from './modules/presupuestos/pages/PresupuestoFormPage'
import PresupuestoDetailPage from './modules/presupuestos/pages/PresupuestoDetailPage'
import AlertasPage           from './modules/alertas/pages/AlertasPage'
import PlanillaEEPP          from './modules/uniformes/pages/PlanillaEEPP'
import UniformesPage         from './modules/uniformes/pages/UniformesPage'
import CapacitacionesPage    from './modules/capacitaciones/pages/CapacitacionesPage'
import ReclamosPage          from './modules/reclamos/pages/ReclamosPage'
import AprobacionHHEEPage    from './modules/hhee/pages/AprobacionHHEEPage'
import PlanillaPresentismoPage from './modules/asistencia/pages/PlanillaPresentismoPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/olvide-password" element={<OlvideContrasenaPage />} />
      <Route path="/restablecer-password" element={<RestablecerContrasenaPage />} />

      <Route element={<AuthGuard />}>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />

          {/* ── Accesibles a todos los roles ─────────────────────────── */}

          {/* Alertas (todos los roles no-operario, guard interno) */}
          <Route path="/alertas" element={<AlertasPage />} />

          {/* Asistencia */}
          <Route path="/asistencia" element={<AsistenciaPage />} />

          {/* Perfil del usuario (todos los roles) */}
          <Route path="/perfil" element={<PerfilPage />} />

          {/* Servicios: la página detecta el rol internamente */}
          <Route path="/servicios"              element={<ServiciosPage />} />
          <Route path="/servicios/:id"          element={<ServicioDetailPage />} />
          <Route path="/servicios/:id/planilla" element={<PlanillaPresentismoPage />} />

          {/* Pedidos operario */}
          <Route path="/pedidos"       element={<PedidosOperarioPage />} />
          <Route path="/pedidos/nuevo" element={<PedidoFormPage />} />
          <Route path="/pedidos/:id"   element={<PedidoDetailPage />} />

          {/* Operativos deshabilitado temporalmente; se conserva el módulo para uso futuro. */}
          <Route path="/operativos/*" element={<Navigate to="/" replace />} />

          {/* ── Bloqueadas para operarios ────────────────────────────── */}
          <Route element={<OperarioGuard />}>
            {/* Personal */}
            <Route path="/personal"            element={<PersonalPage />} />
            <Route path="/personal/nuevo"      element={<EmpleadoFormPage />} />
            <Route path="/personal/:id"              element={<LegajoPage />} />
            <Route path="/personal/:id/editar"       element={<EmpleadoFormPage />} />
            <Route path="/personal/:id/planilla-eepp" element={<PlanillaEEPP />} />

            {/* Clientes */}
            <Route path="/clientes"            element={<ClientesPage />} />
            <Route path="/clientes/nuevo"      element={<ClienteFormPage />} />
            <Route path="/clientes/:id"        element={<ClienteDetailPage />} />
            <Route path="/clientes/:id/editar" element={<ClienteFormPage />} />

            {/* Servicios — crear/editar */}
            <Route path="/servicios/nuevo"      element={<ServicioFormPage />} />
            <Route path="/servicios/:id/editar" element={<ServicioFormPage />} />

            {/* Presupuestos */}
            <Route path="/presupuestos"             element={<PresupuestosPage />} />
            <Route path="/presupuestos/nuevo"        element={<PresupuestoFormPage />} />
            <Route path="/presupuestos/:id"          element={<PresupuestoDetailPage />} />
            <Route path="/presupuestos/:id/editar"   element={<PresupuestoFormPage />} />

            {/* Supervisión (Control) */}
            <Route path="/supervision" element={<SupervisionPage />} />

            {/* Uniformes (Fase 6 — top-level, antes vivía dentro de Depósito) */}
            <Route path="/uniformes" element={<UniformesPage />} />

            {/* Capacitaciones (Fase 6 — top-level, antes era una tab de Control) */}
            <Route path="/capacitaciones" element={<CapacitacionesPage />} />

            {/* Reclamos (Fase 6 — módulo nuevo) */}
            <Route path="/reclamos" element={<ReclamosPage />} />

            {/* Aprobación de Horas Extra (Fase 8 — panel dedicado, antes solo vivía en el legajo) */}
            <Route path="/hhee" element={<AprobacionHHEEPage />} />

            {/* Depósito completo */}
            <Route path="/deposito"                           element={<DepositoPage />} />
            <Route path="/deposito/maquinas"                  element={<MaquinasPage />} />
            <Route path="/deposito/maquinas/nueva"            element={<MaquinaFormPage />} />
            <Route path="/deposito/maquinas/:id"              element={<MaquinaDetailPage />} />
            <Route path="/deposito/maquinas/:id/editar"       element={<MaquinaFormPage />} />
            <Route path="/deposito/herramientas"              element={<HerramientasPage />} />
            <Route path="/deposito/movimientos"               element={<MovimientosMaterialesPage />} />
            <Route path="/deposito/materiales"                element={<MaterialesPage />} />
            <Route path="/deposito/materiales/nuevo"          element={<MaterialFormPage />} />
            <Route path="/deposito/materiales/:id/editar"     element={<MaterialFormPage />} />
            <Route path="/deposito/pedidos"                   element={<PedidosPage />} />
            <Route path="/deposito/pedidos/nuevo"             element={<PedidoFormPage />} />
            <Route path="/deposito/pedidos/:id"               element={<PedidoDetailPage />} />
          </Route>

          {/* ── Solo admin ───────────────────────────────────────────── */}
          <Route element={<AdminGuard />}>
            <Route path="/usuarios"            element={<UsuariosPage />} />
            <Route path="/usuarios/nuevo"      element={<UsuarioFormPage />} />
            <Route path="/usuarios/:id/editar" element={<UsuarioFormPage />} />
            <Route path="/configuracion"       element={<ConfiguracionPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
