// frontend/src/core/Navbar.jsx
import { useAuth } from './AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const { auth, cerrarSesion } = useAuth()
  const navigate = useNavigate()

  const handleCerrarSesion = () => {
    localStorage.removeItem('token')
    cerrarSesion()
    navigate('/login')
  }

  return (
    <nav className="navbar-top d-flex align-items-center justify-content-end px-3">
      {auth.token && (
        <div className="dropdown">
          <button
            className="btn btn-link p-0 dropdown-toggle d-flex align-items-center gap-2"
            data-bs-toggle="dropdown"
          >
            {/* Avatar placeholder — reemplazar con foto real cuando exista */}
            <img
              src="/avatar-default.png"
              alt="usuario"
              className="rounded-circle"
              width={36} height={36}
              onError={(e) => { e.target.src = 'https://ui-avatars.com/api/?name=U' }}
            />
          </button>
          <ul className="dropdown-menu dropdown-menu-end">
            <li>
              <span className="dropdown-item-text fw-bold">{auth.nombre_rol}</span>
            </li>
            <li><hr className="dropdown-divider" /></li>
            <li>
              <button className="dropdown-item text-danger" onClick={handleCerrarSesion}>
                Cerrar sesión
              </button>
            </li>
          </ul>
        </div>
      )}
    </nav>
  )
}