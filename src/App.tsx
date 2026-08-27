import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { ToastContainer } from './components/common/ToastContainer'
import { Layout } from './components/layout/Layout'
import { GuestRoute } from './components/layout/GuestRoute'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { SuperadminRoute } from './components/layout/SuperadminRoute'
import { Tablero } from './pages/Tablero'
import { Detalle } from './pages/Detalle'
import { Categoria } from './pages/Categoria'
import { Busqueda } from './pages/Busqueda'
import { Publicar } from './pages/Publicar'
import { Perfil } from './pages/Perfil'
import { Autor } from './pages/Autor'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Activate } from './pages/Activate'
import { UsersPanel } from './pages/admin/UsersPanel'
import { CategoriesPanel } from './pages/admin/CategoriesPanel'
import { ModerationPanel } from './pages/admin/ModerationPanel'
import { NotFound } from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Tablero />} />
                <Route path="views/:id" element={<Detalle />} />
                <Route path="categories/:id" element={<Categoria />} />
                <Route path="search" element={<Busqueda />} />
                <Route path="authors/:id" element={<Autor />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="views/new" element={<Publicar />} />
                  <Route path="views/:id/edit" element={<Publicar />} />
                  <Route path="profile" element={<Perfil />} />
                </Route>
                <Route element={<GuestRoute />}>
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="activate/:token" element={<Activate />} />
                </Route>
                <Route element={<SuperadminRoute />}>
                  <Route path="admin/users" element={<UsersPanel />} />
                  <Route path="admin/categories" element={<CategoriesPanel />} />
                  <Route path="admin/moderation" element={<ModerationPanel />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </AuthProvider>
        </ThemeProvider>
        <ToastContainer />
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
