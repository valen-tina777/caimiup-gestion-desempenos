// frontend/src/modules/publico/login/pages/index.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../../core/AuthContext'
import { loginUsuario, seleccionarRol } from '../services/login.api'
import LoginForm from '../components/LoginForm'
import RolSelector from '../components/RolSelector'

export default function LoginPage() {
  const navigate = useNavigate()
  const { guardarSesion } = useAuth()

  // ── Estado del proceso ─────────────────────────────────
  const [paso, setPaso] = useState('login')       // 'login' | 'seleccionar-rol'
  const [cargando, setCargando] = useState(false)

  // Datos temporales entre paso 1 y paso 2
  const [datosTemporal, setDatosTemporal] = useState({
    id_persona: null,
    token_temporal: null,
    roles: []
  })

  // ── Paso 1: autenticar ─────────────────────────────────
  const handleLogin = async (login, password) => {
    setCargando(true)
    try {
      const data = await loginUsuario(login, password)
      // Guardamos datos temporales para el paso 2
      setDatosTemporal({
        id_persona: data.id_persona,
        token_temporal: data.token_temporal,
        roles: data.roles
      })
      setPaso('seleccionar-rol')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Error al conectar con el servidor'
      return { error: msg }
    } finally {
      setCargando(false)
    }
  }

  // ── Paso 2: seleccionar rol ────────────────────────────
  const handleSeleccionarRol = async (id_rol) => {
    setCargando(true)
    try {
      const data = await seleccionarRol(
        datosTemporal.id_persona,
        id_rol,
        datosTemporal.token_temporal
      )

      // Guardar token en localStorage para persistencia
      localStorage.setItem('token', data.access_token)

      // Guardar sesión completa en el contexto global
      guardarSesion({
        token: data.access_token,
        id_persona: data.id_persona,
        id_rol: data.id_rol,
        nombre_rol: data.nombre_rol,
        menu: data.menu
      })

      // Navegar a la pantalla principal
      navigate('/app')

    } catch (err) {
      const msg = err.response?.data?.detail || 'Error al cargar el menú'
      return { error: msg }
    } finally {
      setCargando(false)
    }
  }

  // ── Render ─────────────────────────────────────────────
  return (
    <div className="login-container">

      {/* Indicador de pasos */}
      <div className="login-pasos d-flex justify-content-center gap-3 mb-4">
        <span className={`paso-indicador ${paso === 'login' ? 'activo' : 'completado'}`}>
          <i className={`bi ${paso === 'login' ? 'bi-1-circle-fill' : 'bi-check-circle-fill'}`} />
          Credenciales
        </span>
        <span className="paso-separador">─────</span>
        <span className={`paso-indicador ${paso === 'seleccionar-rol' ? 'activo' : ''}`}>
          <i className="bi bi-2-circle-fill" />
          Rol
        </span>
      </div>

      {/* Paso activo */}
      {paso === 'login'
        ? <LoginForm onSuccess={handleLogin} cargando={cargando} />
        : <RolSelector
            roles={datosTemporal.roles}
            onSeleccionar={handleSeleccionarRol}
            cargando={cargando}
          />
      }

    </div>
  )
}