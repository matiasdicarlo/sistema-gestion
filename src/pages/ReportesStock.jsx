import { useState } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import {baseURL} from '../api/constants.js';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import LayoutInventario from '../components/LayoutInventario';

function ReporteStock() {
  const [data, setData] = useState([]);
  const [codigoBarras, setCodigoBarras] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const cargarEvolucion = async () => {
    if (!codigoBarras) return;
    setLoading(true);
    try {
  
      const res = await axios.get(`${baseURL}/api/reportes/stock-evolucion/${codigoBarras}`, { headers });

      const formatted = res.data.map((item) => ({
        fecha: new Date(item.fecha).toLocaleDateString(),
        stock: item.stock,
      }));
      setData(formatted);
    } catch (err) {
      console.error('Error al cargar evolución de stock', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <LayoutInventario>
        
          <h2 className="text-xl font-bold mb-4 text-gray-700">Evolución de Stock</h2>

          {/* Buscador por código de barras */}
          <div className="flex gap-4 mb-6">
            <input
              type="text"
              value={codigoBarras}
              onChange={(e) => setCodigoBarras(e.target.value)}
              placeholder="Ingrese código de barras"
              className="border px-3 py-2 rounded"
            />
            <button
              onClick={cargarEvolucion}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Consultar
            </button>
          </div>

          {/* Gráfico */}
          {loading ? (
            <p className="text-gray-600">Cargando datos...</p>
          ) : data.length === 0 ? (
            <p className="text-gray-600">No hay datos disponibles para este producto.</p>
          ) : (
            <div className="bg-white p-4 rounded shadow">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="fecha" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="stock" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
     
      </LayoutInventario>
    </ProtectedRoute>
  );
}

export default ReporteStock;