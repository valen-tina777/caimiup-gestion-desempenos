// frontend/src/core/AuthContext.jsx
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    token: null,
    id_persona: null,
    id_rol: null,
    nombre_rol: null,
    menu: []        // [{ id_modulo, nombre_modulo, funcionalidades: [...] }]
  })

  const guardarSesion = (datos) => setAuth(datos)

  const cerrarSesion = () => setAuth({
    token: null, id_persona: null,
    id_rol: null, nombre_rol: null, menu: []
  })

  return (
    <AuthContext.Provider value={{ auth, guardarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)