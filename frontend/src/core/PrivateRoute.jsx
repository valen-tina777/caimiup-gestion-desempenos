// frontend/src/core/PrivateRoute.jsx
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function PrivateRoute({ children }) {
  const { auth } = useAuth()
  return auth.token ? children : <Navigate to="/login" replace />
}