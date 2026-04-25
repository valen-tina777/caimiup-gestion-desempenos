// frontend/src/modules/publico/login/components/LoginForm.jsx
import { useState } from 'react'

export default function LoginForm({ onSuccess, cargando }) {
  const [campos, setCampos] = useState({ login: '', password: '' })
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    setCampos({ ...campos, [e.target.name]: e.target.value })
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!campos.login || !campos.password) {
      setError('Ingrese usuario y contraseña')
      return
    }
    // Delega la lógica al padre (index.jsx)
    const resultado = await onSuccess(campos.login, campos.password)
    if (resultado?.error) setError(resultado.error)
  }

  return (
    <div className="login-card card shadow-sm">
      <div className="card-body p-4">

        <h5 className="card-title text-center mb-4 fw-bold">
          Iniciar sesión
        </h5>

        {error && (
          <div className="alert alert-danger py-2 text-center" role="alert">
            {error}
          </div>
        )}

        <div className="mb-3">
          <label className="form-label">Usuario</label>
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-person" />
            </span>
            <input
              type="text"
              name="login"
              className="form-control"
              placeholder="Ingrese su usuario"
              value={campos.login}
              onChange={handleChange}
              autoFocus
              disabled={cargando}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label">Contraseña</label>
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-lock" />
            </span>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Ingrese su contraseña"
              value={campos.password}
              onChange={handleChange}
              disabled={cargando}
            />
          </div>
        </div>

        <button
          className="btn btn-success w-100"
          onClick={handleSubmit}
          disabled={cargando}
        >
          {cargando
            ? <><span className="spinner-border spinner-border-sm me-2" />Verificando...</>
            : <><i className="bi bi-box-arrow-in-right me-2" />Ingresar</>
          }
        </button>

      </div>
    </div>
  )
}