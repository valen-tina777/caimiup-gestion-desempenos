// frontend/src/core/MainLayout.jsx
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

export default function MainLayout() {
  return (
    <div className="app-shell">

      {/* Barra superior */}
      <header className="app-navbar">
        <Navbar />
      </header>

      <div className="app-body">

        {/* Sidebar izquierdo */}
        <aside className="app-sidebar">
          <Sidebar />
        </aside>

        {/* Zona de ejecución — aquí se renderiza cada funcionalidad */}
        <main className="app-content">
          <Outlet />
        </main>

      </div>
    </div>
  )
}