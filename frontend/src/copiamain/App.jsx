// frontend/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './core/AuthContext'
import MainLayout from './core/MainLayout'
import PrivateRoute from './core/PrivateRoute'
import LoginPage from './modules/publico/login/pages/index'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Toda la app vive dentro del MainLayout */}
          <Route path="/" element={<MainLayout />}>

            {/* Login: público, pero dentro del layout */}
            <Route path="login" element={<LoginPage />} />

            {/* Ruta raíz redirige al login */}
            <Route index element={<Navigate to="/login" replace />} />

            {/* Aquí irán las funcionalidades protegidas */}
            {/* <Route path="app/nombre-func" element={
              <PrivateRoute><NombrePage /></PrivateRoute>
            } /> */}

          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App