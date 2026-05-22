import { Routes, Route } from 'react-router-dom'
import AuthGuard from './components/AuthGuard'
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

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<AuthGuard />}>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />

          {/* Personal */}
          <Route path="/personal"            element={<PersonalPage />} />
          <Route path="/personal/nuevo"      element={<EmpleadoFormPage />} />
          <Route path="/personal/:id"        element={<LegajoPage />} />
          <Route path="/personal/:id/editar" element={<EmpleadoFormPage />} />

          {/* Clientes */}
          <Route path="/clientes"            element={<ClientesPage />} />
          <Route path="/clientes/nuevo"      element={<ClienteFormPage />} />
          <Route path="/clientes/:id"        element={<ClienteDetailPage />} />
          <Route path="/clientes/:id/editar" element={<ClienteFormPage />} />

          {/* Servicios */}
          <Route path="/servicios"            element={<ServiciosPage />} />
          <Route path="/servicios/nuevo"      element={<ServicioFormPage />} />
          <Route path="/servicios/:id"        element={<ServicioDetailPage />} />
          <Route path="/servicios/:id/editar" element={<ServicioFormPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
