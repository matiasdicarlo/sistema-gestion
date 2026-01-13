import { useState } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import * as XLSX from 'xlsx';
import jsPDF from "jspdf";
import "jspdf-autotable";
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';


function RankingMovimientos() {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const cargarRanking = async () => {
    if (!desde || !hasta) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `${baseURL}/api/reportes/productos-mas-movimientos?desde=${desde}&hasta=${hasta}`,
        { headers }
      );
      setData(res.data || []);
    } catch (err) {
      console.error('Error al cargar ranking de movimientos', err);
    } finally {
      setLoading(false);
    }
  };

  // Exportar a Excel
  const exportarExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ranking');
    XLSX.writeFile(wb, `ranking_movimientos_${desde}_${hasta}.xlsx`);
  };

  // Exportar a PDF
  const exportarPDF = () => {
    const doc = new jsPDF();
    doc.text('Ranking de Productos con más salida', 14, 10);
    
    doc.autoTable({
      head: [['Producto', 'Cant. de salida']],
      body: data.map((p) => [p.nombre, p.movimientos]),
    });
    doc.save(`ranking_movimientos_${desde}_${hasta}.pdf`);
  };

  return (
    <ProtectedRoute>
      <LayoutInventario>
        
          <h2 className="text-xl font-bold mb-4 text-gray-700">Ranking de productos con más salida</h2>

          {/* Filtros de fecha */}
          <div className="flex gap-4 mb-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Desde</label>
              <input
                type="date"
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
                className="border px-3 py-2 rounded"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Hasta</label>
              <input
                type="date"
                value={hasta}
                onChange={(e) => setHasta(e.target.value)}
                className="border px-3 py-2 rounded"
              />
            </div>
            <button
              onClick={cargarRanking}
              className="self-end bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Consultar
            </button>
          </div>

          {/* Botones de exportación */}
          {data.length > 0 && (
            <div className="flex gap-4 mb-6">
              <button
                onClick={exportarExcel}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Exportar a Excel
              </button>
              <button
                onClick={exportarPDF}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Exportar a PDF
              </button>
            </div>
          )}
<div className="max-w-6xl mx-auto px-4">
          {/* Gráfico */}
          {loading ? (
            <p className="text-gray-600">Cargando datos...</p>
          ) : data.length === 0 ? (
            <p className="text-gray-600">No hay datos disponibles para este período.</p>
          ) : (
            <>
              <div className="bg-white p-4 rounded shadow mb-6">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="nombre" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="movimientos" fill="#f59e0b" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Tabla */}
              <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
                  <thead className="bg-gray-200 text-gray-700">
                    <tr>
                      <th className="px-4 py-2">Producto</th>
                      <th className="px-4 py-2">Cant. de salida</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((p) => (
                      <tr key={p.id} className="border-t">
                        <td className="px-4 py-2 text-gray-700">{p.nombre}</td>
                        <td className="px-4 py-2 font-semibold text-gray-700">{p.movimientos}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </LayoutInventario>
    </ProtectedRoute>
  );
}

export default RankingMovimientos;