import { Routes, Route } from 'react-router-dom'
import AuthGuard from './components/AuthGuard'
import AdminGuard from './components/AdminGuard'
import OperarioGuard from './components/OperarioGuard'
import AppShell from './components/layout/AppShell'
import LoginPage from './pages/LoginPage'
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
import MaterialesPage  from './modules/deposito/materiales/pages/MaterialesPage'
import MaterialFormPage from './modules/deposito/materiales/pages/MaterialFormPage'
import PedidosPage     from './modules/deposito/materiales/pages/PedidosPage'
import PedidoFormPage  from './modules/deposito/materiales/pages/PedidoFormPage'
import PedidoDetailPage from './modules/deposito/materiales/pages/PedidoDetailPage'
import UsuariosPage from './modules/usuarios/pages/UsuariosPage'
import UsuarioFormPage from './modules/usuarios/pages/UsuarioFormPage'
import AsistenciaPage from './modules/asistencia/pages/AsistenciaPage'
import PedidosOperarioPage from './modules/deposito/materiales/pages/PedidosOperarioPage'
import PerfilPage from './pages/PerfilPage'
import OperativosPage      from './modules/operativos/pages/OperativosPage'
import OperativoFormPage   from './modules/operativos/pages/OperativoFormPage'
import OperativoDetailPage from './modules/operativos/pages/OperativoDetailPage'
import PresupuestosPage      from './modules/presupuestos/pages/PresupuestosPage'
import PresupuestoFormPage   from './modules/presupuestos/pages/PresupuestoFormPage'
import PresupuestoDetailPage from './modules/presupuestos/pages/PresupuestoDetailPage'
import AlertasPage           from './modules/alertas/pages/AlertasPage'
import PlanillaEEPP          from './modules/deposito/uniformes/pages/PlanillaEEPP'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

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
          <Route path="/servicios"     element={<ServiciosPage />} />
          <Route path="/servicios/:id" element={<ServicioDetailPage />} />

          {/* Pedidos operario */}
          <Route path="/pedidos"       element={<PedidosOperarioPage />} />
          <Route path="/pedidos/nuevo" element={<PedidoFormPage />} />
          <Route path="/pedidos/:id"   element={<PedidoDetailPage />} />

          {/* Operativos (accesible a todos los roles, permisos internos) */}
          <Route path="/operativos"             element={<OperativosPage />} />
          <Route path="/operativos/:id"         element={<OperativoDetailPage />} />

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

            {/* Operativos — crear/editar */}
            <Route path="/operativos/nuevo"      element={<OperativoFormPage />} />
            <Route path="/operativos/:id/editar" element={<OperativoFormPage />} />

            {/* Presupuestos */}
            <Route path="/presupuestos"             element={<PresupuestosPage />} />
            <Route path="/presupuestos/nuevo"        element={<PresupuestoFormPage />} />
            <Route path="/presupuestos/:id"          element={<PresupuestoDetailPage />} />
            <Route path="/presupuestos/:id/editar"   element={<PresupuestoFormPage />} />

            {/* Supervisión */}
            <Route path="/supervision" element={<SupervisionPage />} />

            {/* Depósito completo */}
            <Route path="/deposito"                           element={<DepositoPage />} />
            <Route path="/deposito/maquinas"                  element={<MaquinasPage />} />
            <Route path="/deposito/maquinas/nueva"            element={<MaquinaFormPage />} />
            <Route path="/deposito/maquinas/:id"              element={<MaquinaDetailPage />} />
            <Route path="/deposito/maquinas/:id/editar"       element={<MaquinaFormPage />} />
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
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
