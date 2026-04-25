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
          <Route path="/" element={<MainLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route index element={<Navigate to="/login" replace />} />
            <Route path="app" element={
              <PrivateRoute><div className="p-4">Seleccione una opción del menú</div></PrivateRoute>
            } />
            {/* Aquí irán las rutas de cada funcionalidad */}
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App