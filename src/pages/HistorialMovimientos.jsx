import { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';

const HistorialMovimientos = () => {
  const [movimientos, setMovimientos] = useState([]);
  const [filtroEmail, setFiltroEmail] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [seleccionados, setSeleccionados] = useState([]);
  const [skuBusqueda, setSkuBusqueda] = useState('');
  const [codigoBusqueda, setCodigoBusqueda] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [productoEncontrado, setProductoEncontrado] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [mensaje, setMensaje] = useState('');
  const movimientosPorPagina = 10;

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    cargarMovimientos();
  }, []);

  const cargarMovimientos = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/movimientos`, { headers });
      setMovimientos(res.data);
    } catch (err) {
      console.error('Error al cargar movimientos', err);
    }
  };

  const filtrarMovimientos = () => {
    return movimientos.filter((m) => {
      const coincideEmail = filtroEmail === '' || m.usuario?.email?.includes(filtroEmail);
      const coincideFecha = filtroFecha === '' || m.fecha.startsWith(filtroFecha);
      const coincideTipo = filtroTipo === '' || m.tipo === filtroTipo;
      return coincideEmail && coincideFecha && coincideTipo;
    });
  };

  const movimientosFiltrados = filtrarMovimientos();
  const totalPaginas = Math.ceil(movimientosFiltrados.length / movimientosPorPagina);
  const movimientosPaginados = movimientosFiltrados.slice(
    (paginaActual - 1) * movimientosPorPagina,
    paginaActual * movimientosPorPagina
  );

  const buscarPorProducto = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/items`, { headers });
      const producto = res.data.find(
        (p) => p.sku === skuBusqueda || p.codigoBarras === codigoBusqueda
      );
      if (producto) {
        const resMov = await axios.get(`${baseURL}/api/movimientos/producto/${producto.id}`, { headers });
        setMovimientos(resMov.data);
        setProductoEncontrado(producto);
        setModalVisible(false);
        setPaginaActual(1);
      } else {
        alert('Producto no encontrado');
      }
    } catch (err) {
      console.error('Error al buscar producto', err);
      setMensaje('Error al buscar producto.');
    }
  };

  const toggleSeleccion = (id) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const eliminarSeleccionados = async () => {
    const confirmar = window.confirm(`¿Eliminar ${seleccionados.length} movimiento(s)? Esta acción no se puede deshacer.`);
    if (!confirmar) return;

    try {
      for (const id of seleccionados) {
        await axios.delete(`${baseURL}/api/movimientos/${id}`, { headers });
      }
      cargarMovimientos();
      setSeleccionados([]);
      setMensaje('Movimiento(s) eliminado(s).');
    } catch (err) {
      console.error('Error al eliminar movimientos', err);
      setMensaje('Error al eliminar movimientos.');
    }
  };

  const vaciarHistorial = async () => {
    const confirmar = window.confirm('¿Vaciar todo el historial de movimientos? Esta acción no se puede deshacer.');
    if (!confirmar) return;

    try {
      await axios.delete(`${baseURL}/api/movimientos/vaciar`, { headers });
      cargarMovimientos();
      setSeleccionados([]);
      setMensaje('Movimiento(s) eliminado(s).');
    } catch (err) {
      console.error('Error al vaciar historial', err);
      setMensaje('Error al vaciar historial.');
    }
  };

  const exportarPDF = () => {
    const doc = new jsPDF();

    if (typeof doc.autoTable !== 'function') {
      console.error('autoTable no está disponible en jsPDF');
      alert('Error: autoTable no está disponible. Verificá el import de jspdf-autotable.');
      return;
    }

    doc.text('Historial de Movimientos', 14, 20);
    doc.autoTable({
      head: [['Fecha', 'Tipo', 'Cantidad', 'Email']],
      body: movimientosFiltrados.map((m) => [
        m.fecha.slice(0, 10),
        m.tipo,
        m.cantidad,
        m.usuario?.email || '',
      ]),
      startY: 30,
    });

    doc.save('historial_movimientos.pdf');
  };

  useEffect(() => {
    if (mensaje) {
      const timer = setTimeout(() => setMensaje(''), 10000);
      return () => clearTimeout(timer);
    }
  }, [mensaje]);

  return (
    <ProtectedRoute>
      <LayoutInventario>
        
          <h2 className="text-xl font-bold mb-4 text-gray-700">Historial de movimientos</h2>
           {mensaje && <p className="mb-4 p-3 bg-gray-100 border border-gray-300 text-black rounded">{mensaje}</p>}

          <div className="flex flex-wrap gap-4 mb-6">
            <input
              type="text"
              value={filtroEmail}
              onChange={(e) => setFiltroEmail(e.target.value)}
              placeholder="Buscar por email"
              className="border px-3 py-2 rounded"
            />
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="border px-3 py-2 rounded"
            />
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="border px-3 py-2 rounded"
            >
              <option value="">Todos</option>
              <option value="ENTRADA">Entrada</option>
              <option value="SALIDA">Salida</option>
            </select>
            <button
              onClick={() => setModalVisible(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Buscar por producto
            </button>
            <button
              onClick={eliminarSeleccionados}
              disabled={seleccionados.length === 0}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Eliminar seleccionados
            </button>
            <button
              onClick={vaciarHistorial}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            >
              Vaciar historial
            </button>
            <button
              onClick={exportarPDF}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Exportar a PDF
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
              <thead className="bg-gray-200 text-gray-700">
                <tr>
                  <th className="px-4 py-2">✔</th>
                  <th className="px-4 py-2">Fecha</th>
                  <th className="px-4 py-2">Tipo</th>
                  <th className="px-4 py-2">Cantidad</th>
                  <th className="px-4 py-2">Usuario</th>
                </tr>
              </thead>
              <tbody>
                {movimientosPaginados.map((m) => (
                  <tr key={m.id} className="border-t">
                    <td className="px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={seleccionados.includes(m.id)}
                        onChange={() => toggleSeleccion(m.id)}
                      />
                    </td>
                    <td className="text-gray-700 px-4 py-2">{m.fecha.slice(0, 10)}</td>
                    <td className="text-gray-700 px-4 py-2">{m.tipo}</td>
                    <td className="text-gray-700 px-4 py-2">{m.cantidad}</td>
                    <td className="text-gray-700 px-4 py-2">{m.usuario?.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-center mt-4 gap-2">
            {Array.from({ length: totalPaginas }, (_, i) => (
              <button
                key={i}
                onClick={() => setPaginaActual(i + 1)}
                className={`px-3 py-1 rounded ${paginaActual === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {modalVisible && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className=" bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-gray-700 text-lg font-bold mb-4">Buscar movimientos por producto</h3>

                {productoEncontrado && (
                  <div className="text-gray-700 bg-gray-100 p-3 rounded mb-4 text-sm">
                    <p><strong>Nombre:</strong> {productoEncontrado.nombre}</p>
                    <p><strong>SKU:</strong> {productoEncontrado.sku}</p>
                    <p><strong>Stock actual:</strong> {productoEncontrado.stockActual}</p>
                  </div>
                )}

                <input
                  type="text"
                  value={skuBusqueda}
                  onChange={(e) => setSkuBusqueda(e.target.value)}
                  placeholder="SKU"
                  className="border px-3 py-2 rounded mb-2 w-full"
                />
                <input
                  type="text"
                  value={codigoBusqueda}
                  onChange={(e) => setCodigoBusqueda(e.target.value)}
                  placeholder="Código de barras"
                  className="border px-3 py-2 rounded mb-4 w-full"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={buscarPorProducto}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Buscar
                  </button>
                  <button
                    onClick={() => {
                      setModalVisible(false);
                      setProductoEncontrado(null);
                      setSkuBusqueda('');
                      setCodigoBusqueda('');
                    }}
                    className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}
        
      </LayoutInventario>
    </ProtectedRoute>
  );
};

export default HistorialMovimientos;