import { Navigate, Route, Routes } from 'react-router-dom';

import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleGate from './routes/RoleGate';
import AdminIndexRedirect from './routes/AdminIndexRedirect';

import Home from './pages/public/Home';
import About from './pages/public/About';
import Login from './pages/auth/Login';
import CategoriaList from './pages/admin/categorias/CategoriaList';
import CategoriaForm from './pages/admin/categorias/CategoriaForm';
import ProductoList from './pages/admin/productos/ProductoList';
import ProductoForm from './pages/admin/productos/ProductoForm';
import TransporteList from './pages/admin/transportes/TransporteList';
import TransporteForm from './pages/admin/transportes/TransporteForm';

import BodegaList from './pages/admin/bodegas/BodegaList';
import BodegaForm from './pages/admin/bodegas/BodegaForm';
import MovimientoList from './pages/admin/movimientos/MovimientoList';
import MovimientoForm from './pages/admin/movimientos/MovimientoForm';
import KardexList from './pages/admin/kardex/KardexList';
import StockBodega from './pages/admin/stock/StockBodega';
import ConductorList from './pages/admin/conductores/ConductorList';
import ConductorForm from './pages/admin/conductores/ConductorForm';
import RutaEntregaList from './pages/admin/rutas/RutaEntregaList';
import RutaEntregaForm from './pages/admin/rutas/RutaEntregaForm';
import RutaEntregaDetail from './pages/admin/rutas/RutaEntregaDetail';
import GuiaRemisionList from './pages/admin/guias/GuiaRemisionList';
import GuiaRemisionForm from './pages/admin/guias/GuiaRemisionForm';
import GuiaRemisionDetail from './pages/admin/guias/GuiaRemisionDetail';
import UsuarioList from './pages/admin/usuarios/UsuarioList';
import UsuarioForm from './pages/admin/usuarios/UsuarioForm';
import RolList from './pages/admin/roles/RolList';
import RolForm from './pages/admin/roles/RolForm';
import Forbidden from './pages/Forbidden';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/sobre" element={<About />} />
        <Route path="/contacto" element={<Navigate to="/sobre" replace />} />
        <Route path="/forbidden" element={<Forbidden />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminIndexRedirect />} />

          <Route
            path="categorias"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <CategoriaList />
              </RoleGate>
            }
          />
          <Route
            path="categorias/:id"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <CategoriaForm />
              </RoleGate>
            }
          />

          <Route
            path="bodegas"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <BodegaList />
              </RoleGate>
            }
          />
          <Route
            path="bodegas/:id"
            element={
              <RoleGate allow={['ADMIN']}>
                <BodegaForm />
              </RoleGate>
            }
          />

          <Route
            path="productos"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <ProductoList />
              </RoleGate>
            }
          />
          <Route
            path="productos/:id"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <ProductoForm />
              </RoleGate>
            }
          />

          <Route
            path="movimientos"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <MovimientoList />
              </RoleGate>
            }
          />
          <Route
            path="movimientos/nuevo"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <MovimientoForm />
              </RoleGate>
            }
          />

          <Route
            path="kardex"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <KardexList />
              </RoleGate>
            }
          />

          <Route
            path="stock-bodega"
            element={
              <RoleGate allow={['ADMIN', 'BODEGA']}>
                <StockBodega />
              </RoleGate>
            }
          />

          <Route
            path="transportes"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <TransporteList />
              </RoleGate>
            }
          />
          <Route
            path="transportes/:id"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <TransporteForm />
              </RoleGate>
            }
          />

          <Route
            path="conductores"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <ConductorList />
              </RoleGate>
            }
          />
          <Route
            path="conductores/:id"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <ConductorForm />
              </RoleGate>
            }
          />

          <Route
            path="rutas"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <RutaEntregaList />
              </RoleGate>
            }
          />
          <Route
            path="rutas/nuevo"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <RutaEntregaForm />
              </RoleGate>
            }
          />
          <Route
            path="rutas/:id"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <RutaEntregaDetail />
              </RoleGate>
            }
          />

          <Route
            path="guias"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <GuiaRemisionList />
              </RoleGate>
            }
          />
          <Route
            path="guias/nuevo"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <GuiaRemisionForm />
              </RoleGate>
            }
          />
          <Route
            path="guias/:id"
            element={
              <RoleGate allow={['ADMIN', 'LOGISTICA']}>
                <GuiaRemisionDetail />
              </RoleGate>
            }
          />

          <Route
            path="usuarios"
            element={
              <RoleGate allow={['ADMIN']}>
                <UsuarioList />
              </RoleGate>
            }
          />
          <Route
            path="usuarios/:id"
            element={
              <RoleGate allow={['ADMIN']}>
                <UsuarioForm />
              </RoleGate>
            }
          />

          <Route
            path="roles"
            element={
              <RoleGate allow={['ADMIN']}>
                <RolList />
              </RoleGate>
            }
          />
          <Route
            path="roles/:id"
            element={
              <RoleGate allow={['ADMIN']}>
                <RolForm />
              </RoleGate>
            }
          />

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
