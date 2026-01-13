// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AltaProveedor from './pages/AltaProveedor';
import AltaCategoria from './pages/AltaCategorias';
import AltaProducto from './pages/AltaProducto';
import ListadoProveedores from './pages/ListadoProveedores';
import ListadoProductos from './pages/ListadoProductos';
import RegistroMovimientos from './pages/RegistrarMovimientos';
import HistorialMovimientos from './pages/HistorialMovimientos';
import AlertasStock from './pages/AlertasStock';
import ReporteStock from './pages/ReportesStock';
import RankingMovimientos from './pages/RankingMovimientos';
import KPIsStock from './pages/KpisStock';
import HistorialMovimientosCaja from './pages/HistorialMovimietosCaja';
import EstadisticasFlujoCaja from './pages/EstadisticasFlujoCaja';
import DashboardInventario from './pages/DashboardInventario';
import DashboardFlujoCaja from './pages/DashboardFlujoCaja';
import AltaClientes from './pages/AltaClientes';
import ListaClientes from './pages/ListadoClientes';
import AltaComprobantes from './pages/AltaComprobantes';
import HistorialComprobantes from './pages/HistorialComprobantes';
import DashboardComprobantes from './pages/DashboardComprobantes';
import Configuraciones from './pages/Configuraciones';
import ActualizarPrecios from './pages/ActualizarPrecios';

function App() {
  const token = localStorage.getItem('token');

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />}/>
      <Route path="/dashboard-inventario" element={<DashboardInventario />} />
      <Route path="/proveedores/alta" element={<AltaProveedor />} />
      <Route path="/proveedores/listado" element={<ListadoProveedores />} />
      <Route path="/productos/categorias/alta" element={<AltaCategoria />} />
      <Route path="/productos/alta" element={<AltaProducto />} />
      <Route path="/productos/listado" element={<ListadoProductos />} />
      <Route path="/productos/movimientos/registrar" element={<RegistroMovimientos />} />
      <Route path="/productos/movimientos/historial" element={<HistorialMovimientos />} />
      <Route path="/productos/actualizar-precios" element={<ActualizarPrecios />} />
      <Route path="/productos/alertas" element={<AlertasStock />} />
      <Route path="/productos/reportes-stock" element={<ReporteStock />} />
      <Route path="/productos/ranking-movimientos" element={<RankingMovimientos />} />
      <Route path="/productos/kpis-stock" element={<KPIsStock />} />
      <Route path="/dashboard-flujo-caja" element={<DashboardFlujoCaja />} />
      <Route path="/flujo-caja/historial" element={<HistorialMovimientosCaja />} />
      <Route path="/flujo-caja/estadisticas" element={<EstadisticasFlujoCaja />} />
      <Route path="/clientes/alta" element={<AltaClientes />} />
      <Route path="/clientes/listado" element={<ListaClientes />} />
      <Route path="/comprobantes/alta" element={<AltaComprobantes />} />
      <Route path="/comprobantes/historial" element={<HistorialComprobantes />} />
      <Route path="/dashboard-comprobantes" element={<DashboardComprobantes />} />
      <Route path="/configuraciones" element={<Configuraciones />} />
    </Routes>
  );
}

export default App;

