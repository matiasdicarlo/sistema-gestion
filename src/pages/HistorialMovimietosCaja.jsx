import { useState } from "react";
import axios from "axios";
import ProtectedRoute from "../components/ProtectedRoute";
import jsPDF from "jspdf";
import "jspdf-autotable";
import LayoutCaja from "../components/LayoutCaja";
import {baseURL} from '../api/constants.js';

function HistorialMovimientosCaja() {
  const [movimientos, setMovimientos] = useState([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const consultarMovimientos = async () => {
    if (!start || !end) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `${baseURL}/api/flujo-caja/list?start=${start}&end=${end}`,
        { headers }
      );
      setMovimientos(res.data || []);
    } catch (err) {
      console.error("Error al consultar movimientos", err);
    } finally {
      setLoading(false);
    }
  };

  // Exportar a PDF
  const exportarPDF = () => {
    const doc = new jsPDF();
    doc.text("Historial de Movimientos de Caja", 14, 10);
    doc.autoTable({
      head: [["Tipo", "Descripción", "Monto", "Fecha"]],
      body: movimientos.map((m) => [
        m.type,
        m.description,
        `$${m.amount.toFixed(2)}`,
        new Date(m.createdAt).toLocaleString(),
      ]),
    });
    doc.save(`historial_movimientos_${start}_${end}.pdf`);
  };

  return (
    <ProtectedRoute>
      <LayoutCaja>
        
          <h2 className="text-xl font-bold text-gray-700">Historial de Movimientos</h2>

          {/* Filtros de fecha */}
          <div className="flex gap-4 mb-4">
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="border px-3 py-2 rounded"
            />
            <input
              type="datetime-local"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="border px-3 py-2 rounded"
            />
            <button
              onClick={consultarMovimientos}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Consultar
            </button>
            {movimientos.length > 0 && (
              <button
                onClick={exportarPDF}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Exportar PDF
              </button>
            )}
          </div>

          {/* Tabla de movimientos */}
          {loading ? (
            <p className="text-gray-600">Cargando movimientos...</p>
          ) : movimientos.length === 0 ? (
            <p className="text-gray-600">No hay movimientos en el período seleccionado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
                <thead className="bg-gray-200 text-gray-700">
                  <tr>
                    <th className="px-4 py-2">Tipo</th>
                    <th className="px-4 py-2">Descripción</th>
                    <th className="px-4 py-2">Monto</th>
                    <th className="px-4 py-2">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.map((m) => (
                    <tr
                      key={m.id}
                      className={`border-t ${
                        m.type === "INGRESO" ? "bg-green-50" : "bg-red-50"
                      }`}
                    >
                      <td className="px-4 py-2 font-semibold text-gray-800">{m.type}</td>
                      <td className="px-4 py-2 text-gray-700">{m.description}</td>
                      <td className="px-4 py-2 text-gray-700">${m.amount.toFixed(2)}</td>
                      <td className="px-4 py-2 text-gray-700">
                        {new Date(m.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

      </LayoutCaja>
    </ProtectedRoute>
  );
}

export default HistorialMovimientosCaja;