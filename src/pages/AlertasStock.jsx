import { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';

function AlertasStock() {
  const [alertas, setAlertas] = useState([]);
  const [filtroTipo, setFiltroTipo] = useState('TODAS');
  const [pagina, setPagina] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const cargarAlertas = async (paginaActual=0) => {
    try {
      const res = await axios.get(`${baseURL}/api/alertas/stock-alertas`, { headers });
      const data = Array.isArray(res.data) ? res.data : [];
      const size = 10;
      const inicio = paginaActual * size;
      const fin = inicio + size;
      const paginaData =data.slice(inicio, fin);

      setAlertas(paginaData);
      setTotalPaginas(Math.ceil(data.length / size));
      setPagina(paginaActual);
    } catch (err) {
      console.error('Error al cargar alertas', err);
    }
  };

  useEffect(() => {
    cargarAlertas();
  }, []);

  const alertasFiltradas = alertas.filter((a) => {
    if (filtroTipo === 'TODAS') return true;
    if (filtroTipo === 'MINIMO') return a.stockActual <= a.stockMinimo;
    if (filtroTipo === 'MAXIMO') return a.stockActual > a.stockMaximo;
    return true;
  });

  // Contadores
  const totalMinimo = alertas.filter((a) => a.stockActual <= a.stockMinimo).length;
  const totalMaximo = alertas.filter((a) => a.stockActual > a.stockMaximo).length;

  return (
    <ProtectedRoute>
      <LayoutInventario>

        <h2 className="text-xl font-bold mb-4 text-gray-700">Alertas de Stock</h2>

        {/* Contadores */}
        <div className="flex gap-6 mb-6">
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded shadow">
            Stock mínimo: <span className="font-bold">{totalMinimo}</span>
          </div>
          <div className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded shadow">
            Stock máximo: <span className="font-bold">{totalMaximo}</span>
          </div>
          <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded shadow">
            Total alertas: <span className="font-bold">{alertas.length}</span>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex gap-4 mb-6">
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="TODAS">Todas</option>
            <option value="MINIMO">Stock mínimo</option>
            <option value="MAXIMO">Stock máximo</option>
          </select>
         
        </div>

        {/* Tabla de alertas */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
            <thead className="bg-gray-200 text-gray-700">
              <tr>
                <th className="px-4 py-2">Producto</th>
                <th className="px-4 py-2">Stock actual</th>
                <th className="px-4 py-2">Stock mínimo</th>
                <th className="px-4 py-2">Stock máximo</th>
                <th className="px-4 py-2">Tipo de alerta</th>
              </tr>
            </thead>
            <tbody>
              {alertasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-gray-600">
                    No hay alertas activas.
                  </td>
                </tr>
              ) : (
                alertasFiltradas.map((a) => {
                  const tipo =
                    a.stockActual <= a.stockMinimo
                      ? 'Stock mínimo'
                      : a.stockActual > a.stockMaximo
                        ? 'Stock máximo'
                        : 'Sin alerta';

                  const color =
                    tipo === 'Stock mínimo'
                      ? 'bg-red-100 text-red-700'
                      : tipo === 'Stock máximo'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700';

                  return (
                    <tr key={a.id} className="border-t">
                      <td className="px-4 py-2 text-black">{a.nombre}</td>
                      <td className="px-4 py-2 text-black">{a.stockActual}</td>
                      <td className="px-4 py-2 text-black">{a.stockMinimo}</td>
                      <td className="px-4 py-2 text-black">{a.stockMaximo}</td>
                      <td className={`px-4 py-2 font-semibold ${color}`}>{tipo}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          {/* Paginación */}
          <div className="flex justify-between items-center mt-4">
            <button
              disabled={pagina === 0}
              onClick={() => cargarAlertas(pagina - 1)}
              className={`px-4 py-2 rounded ${pagina === 0
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-gray-600 text-white hover:bg-gray-700"
                }`}
            >
              ◀ Anterior
            </button>

            <span className="text-gray-700">
              Página {pagina + 1} de {totalPaginas}
            </span>

            <button
              disabled={pagina >= totalPaginas - 1}
              onClick={() => cargarAlertas(pagina + 1)}
              className={`px-4 py-2 rounded ${pagina >= totalPaginas - 1
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-gray-600 text-white hover:bg-gray-700"
                }`}
            >
              Siguiente ▶
            </button>
          </div>
        </div>

      </LayoutInventario>
    </ProtectedRoute>
  );
}

export default AlertasStock;