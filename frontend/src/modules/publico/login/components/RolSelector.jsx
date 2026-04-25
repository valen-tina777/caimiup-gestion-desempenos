// frontend/src/modules/publico/login/components/RolSelector.jsx
import { useState } from 'react'

export default function RolSelector({ roles, onSeleccionar, cargando }) {
  const [rolElegido, setRolElegido] = useState(null)
  const [error, setError] = useState(null)

  const handleSeleccionar = async () => {
    if (!rolElegido) {
      setError('Seleccione un rol para continuar')
      return
    }
    const resultado = await onSeleccionar(rolElegido)
    if (resultado?.error) setError(resultado.error)
  }

  return (
    <div className="login-card card shadow-sm">
      <div className="card-body p-4">

        <h5 className="card-title text-center mb-1 fw-bold">
          Seleccione un rol
        </h5>
        <p className="text-center text-muted small mb-4">
          Con este rol se cargará el menú de la aplicación
        </p>

        {error && (
          <div className="alert alert-danger py-2 text-center">
            {error}
          </div>
        )}

        {/* Lista de roles como tarjetas seleccionables */}
        <div className="d-flex flex-column gap-2 mb-4">
          {roles.map((rol) => (
            <button
              key={rol.id_rol}
              className={`rol-opcion btn text-start d-flex align-items-center gap-3 ${
                rolElegido === rol.id_rol
                  ? 'btn-success text-white'
                  : 'btn-outline-secondary'
              }`}
              onClick={() => {
                setRolElegido(rol.id_rol)
                setError(null)
              }}
              disabled={cargando}
            >
              <i className={`bi bi-person-badge fs-5 ${
                rolElegido === rol.id_rol ? 'text-white' : 'text-success'
              }`} />
              <div>
                <div className="fw-semibold">{rol.nombre_rol}</div>
                {rol.descripcion && (
                  <div className="small opacity-75">{rol.descripcion}</div>
                )}
              </div>
              {rolElegido === rol.id_rol && (
                <i className="bi bi-check-circle-fill ms-auto" />
              )}
            </button>
          ))}
        </div>

        <button
          className="btn btn-success w-100"
          onClick={handleSeleccionar}
          disabled={cargando || !rolElegido}
        >
          {cargando
            ? <><span className="spinner-border spinner-border-sm me-2" />Cargando menú...</>
            : <><i className="bi bi-check2-circle me-2" />Confirmar rol</>
          }
        </button>

      </div>
    </div>
  )
}