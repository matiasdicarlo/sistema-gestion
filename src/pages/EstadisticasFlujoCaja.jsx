import { useState, useEffect } from "react";
import axios from "axios";
import {baseURL} from '../api/constants.js';
import ProtectedRoute from "../components/ProtectedRoute";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from "recharts";
import LayoutCaja from "../components/LayoutCaja";

function EstadisticasFlujoCaja() {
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


  const dataIngresosEgresos = (() => {
    const agrupado = {};
    movimientos.forEach(m => {
      const fecha = new Date(m.createdAt).toLocaleDateString();
      if (!agrupado[fecha]) agrupado[fecha] = { fecha, ingreso: 0, egreso: 0 };
      if (m.type === "INGRESO") agrupado[fecha].ingreso += m.amount;
      else agrupado[fecha].egreso += m.amount;
    });
    return Object.values(agrupado);
  })();


  const dataSaldo = (() => {
    let saldo = 0;
    return movimientos
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .map(m => {
        if (m.type === "INGRESO") saldo += m.amount;
        else saldo -= m.amount;
        return {
          fecha: new Date(m.createdAt).toLocaleDateString(),
          saldo
        };
      });
  })();

  return (
    <ProtectedRoute>
      <LayoutCaja>
    
          <h2 className="text-xl font-bold text-gray-700">Estadísticas de Flujo de Caja</h2>

          {/* Filtros */}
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
          </div>

          {loading ? (
            <p className="text-gray-600">Cargando datos...</p>
          ) : movimientos.length === 0 ? (
            <p className="text-gray-600">No hay movimientos en el período seleccionado.</p>
          ) : (
            <>
            <div className="max-w-6xl mx-auto px-4 space-y-6">
              {/* Gráfico Ingresos vs Egresos */}
              <div className="bg-white p-4 rounded shadow">
                <h3 className="font-semibold mb-2 text-gray-800">Ingresos vs Egresos</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={dataIngresosEgresos}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="fecha" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="ingreso" fill="#4ade80" name="Ingresos" />
                    <Bar dataKey="egreso" fill="#f87171" name="Egresos" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Gráfico Evolución del saldo */}
              <div className="bg-white p-4 rounded shadow">
                <h3 className="font-semibold mb-2 text-gray-800">Evolución del Saldo</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={dataSaldo}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="fecha" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="saldo" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              </div>
            </>
          )}
      
      </LayoutCaja>
    </ProtectedRoute>
  );
}

export default EstadisticasFlujoCaja;