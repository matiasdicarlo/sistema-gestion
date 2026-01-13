import { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';

function KPIsStock() {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const cargarKPIs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseURL}/api/reportes/kpis-stock`, { headers });
      setKpis(res.data);
    } catch (err) {
      console.error('Error al cargar KPIs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarKPIs();
  }, []);

  return (
    <ProtectedRoute>
      <LayoutInventario>
        
          <h2 className="text-xl font-bold mb-6 text-gray-700">KPIs Globales del Inventario</h2>
         <div className="max-w-6xl mx-auto px-4">
          {loading ? (
            <p className="text-gray-600">Cargando métricas...</p>
          ) : !kpis ? (
            <p className="text-gray-600">No hay datos disponibles.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-red-100 p-6 rounded shadow text-center">
                <h4 className="text-sm text-red-700 font-semibold">Productos en mínimo</h4>
                <p className="text-2xl font-bold text-red-700">{kpis.productosEnMinimo}</p>
              </div>
              <div className="bg-yellow-100 p-6 rounded shadow text-center">
                <h4 className="text-sm text-yellow-700 font-semibold">Productos en máximo</h4>
                <p className="text-2xl font-bold text-yellow-700">{kpis.productosEnMaximo}</p>
              </div>
              <div className="bg-blue-100 p-6 rounded shadow text-center">
                <h4 className="text-sm text-blue-700 font-semibold">Movimientos del mes</h4>
                <p className="text-2xl font-bold text-blue-700">{kpis.totalMovimientosMes}</p>
              </div>
              <div className="bg-green-100 p-6 rounded shadow text-center">
                <h4 className="text-sm text-green-700 font-semibold">Valor total del stock</h4>
                <p className="text-2xl font-bold text-green-700">${kpis.valorTotalStock.toFixed(2)}</p>
              </div>
            </div>
          )}

          {kpis && (
            <p className="mt-4 text-sm text-gray-500">
              Última actualización: {new Date(kpis.ultimaActualizacion).toLocaleString()}
            </p>
          )}
        </div>
      </LayoutInventario>
    </ProtectedRoute>
  );
}

export default KPIsStock;