import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Layout } from './components/layout/Layout'
import { GuestRoute } from './components/layout/GuestRoute'
import { SuperadminRoute } from './components/layout/SuperadminRoute'
import { Tablero } from './pages/Tablero'
import { Detalle } from './pages/Detalle'
import { Categoria } from './pages/Categoria'
import { Busqueda } from './pages/Busqueda'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Activate } from './pages/Activate'
import { UsersPanel } from './pages/admin/UsersPanel'
import { CategoriesPanel } from './pages/admin/CategoriesPanel'
import { ModerationPanel } from './pages/admin/ModerationPanel'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Tablero />} />
            <Route path="views/:id" element={<Detalle />} />
            <Route path="categories/:id" element={<Categoria />} />
            <Route path="search" element={<Busqueda />} />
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
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
