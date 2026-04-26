// frontend/src/core/Sidebar.jsx
import { useState } from 'react'
import { useAuth } from './AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Sidebar() {
  const { auth } = useAuth()
  const navigate = useNavigate()
  const [moduloAbierto, setModuloAbierto] = useState(null)

  if (!auth.token) {
    return <aside className="sidebar" />
  }

  return (
    <aside className="sidebar">

      {/* Rol activo */}
      <div className="sidebar-rol px-3 py-2 fw-bold text-white">
        {auth.nombre_rol}
      </div>

      {/* Menú dinámico agrupado por módulo */}
      <ul className="sidebar-menu list-unstyled mb-0">
        {auth.menu.map((modulo) => (
          <li key={modulo.id_modulo}>

            {/* Cabecera del módulo — actúa como acordeón */}
            <button
              className="sidebar-modulo w-100 text-start d-flex align-items-center gap-2"
              onClick={() =>
                setModuloAbierto(
                  moduloAbierto === modulo.id_modulo ? null : modulo.id_modulo
                )
              }
            >
              <i className="bi bi-folder" />
              {modulo.nombre_modulo || modulo.carpeta_modulo}
              <i className={`bi ms-auto ${
                moduloAbierto === modulo.id_modulo
                  ? 'bi-chevron-up' : 'bi-chevron-down'
              }`} />
            </button>

            {/* Funcionalidades del módulo */}
            {moduloAbierto === modulo.id_modulo && (
              <ul className="list-unstyled sidebar-funcionalidades">
                {modulo.funcionalidades.map((func) => (
                  <li key={func.id_funcionalidad}>
                    <button
                      className="sidebar-func w-100 text-start d-flex align-items-center gap-2"
                      onClick={() => navigate(
                        `/app/${modulo.carpeta_modulo}/${func.carpeta_funcionalidad}`
                      )}
                    >
                      <i className="bi bi-file-text" />
                      {func.nombre_funcionalidad || func.carpeta_funcionalidad}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </aside>
  )
}