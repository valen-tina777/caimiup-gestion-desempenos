// frontend/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './core/AuthContext'
import MainLayout from './core/MainLayout'
import PrivateRoute from './core/PrivateRoute'
import LoginPage from './modules/publico/login/pages/index'
import { lazy, Suspense } from 'react'

// Vite escanea todos los index.jsx dentro de modules/**/pages/
const paginas = import.meta.glob('./modules/*/*/pages/index.jsx')

// Convierte la ruta del archivo en la ruta de la URL
// ./modules/administracion/gestion_funcionalidades/pages/index.jsx
//   → /app/administracion/gestion_funcionalidades
function archivoARuta(ruta) {
  const match = ruta.match(/\.\/modules\/(.+?)\/(.+?)\/pages\/index\.jsx/)
  if (!match) return null
  return `/app/${match[1]}/${match[2]}`
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route index element={<Navigate to="/login" replace />} />
            <Route path="app" element={
              <PrivateRoute>
                <div className="p-4">Seleccione una opción del menú</div>
              </PrivateRoute>
            } />

            {/* Rutas generadas automáticamente */}
            {Object.entries(paginas).map(([archivo, importar]) => {
              const ruta = archivoARuta(archivo)
              if (!ruta) return null
              const Pagina = lazy(importar)
              return (
                <Route
                  key={ruta}
                  path={ruta}
                  element={
                    <PrivateRoute>
                      <Suspense fallback={<div className="p-4">Cargando...</div>}>
                        <Pagina />
                      </Suspense>
                    </PrivateRoute>
                  }
                />
              )
            })}

          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App