import { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';

const RegistroMovimientos = () => {
  const [productos, setProductos] = useState([]);
  const [todosLosProductos, setTodosLosProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cantidades, setCantidades] = useState({});
  const [tiposMovimiento, setTiposMovimiento] = useState({});
  const [highlightIds, setHighlightIds] = useState([]);
  const [pagina, setPagina] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async (paginaActual = 0) => {
    const res = await axios.get(`${baseURL}/api/items`, { headers });
    if (Array.isArray(res.data)) {
      setTodosLosProductos(res.data);
      const size = 10;
      const inicio = paginaActual * size;
      const fin = inicio + size;
      const paginaData = res.data.slice(inicio, fin);
      setProductos(paginaData);
      setTotalPaginas(Math.ceil(res.data.length / size));
      setPagina(paginaActual);

    } else {
      console.warn('La respuesta no es un array:', res.data);
      setTodosLosProductos([]);
      setProductos([]);
    }
  };

  const buscarProducto = () => {
    const filtro = busqueda.toLowerCase();
    const resultado = todosLosProductos.filter((p) =>
      p.nombre.toLowerCase().includes(filtro) ||
      p.sku.toLowerCase().includes(filtro) ||
      p.codigoBarras.toLowerCase().includes(filtro) ||
      p.categoria?.nombre.toLowerCase().includes(filtro)
    );
    setProductos(resultado);
  };

  const registrarMovimiento = async (idProducto) => {
    try {
      const body = {
        tipo: tiposMovimiento[idProducto] || 'ENTRADA',
        cantidad: cantidades[idProducto] || 1,
      };
      const endpoint = `${baseURL}/api/movimientos/${body.tipo.toLowerCase()}/${idProducto}`;
      const res = await axios.post(endpoint, body, { headers });

      setMensaje(`Movimiento registrado: ${res.data.tipo} de ${res.data.cantidad} unidad(es)`);

      // mover producto al inicio
      setProductos((prev) => {
        const actualizado = prev.find((p) => p.id === idProducto);
        const resto = prev.filter((p) => p.id !== idProducto);
        return [actualizado, ...resto];
      });

      // marcar highlight
      setHighlightIds([idProducto]);
      setTimeout(() => setHighlightIds([]), 10000);

      // recargar stock desde backend
      cargarProductos();
    } catch (err) {
      console.error('Error al registrar movimiento', err);
      setMensaje('Error al registrar movimiento.');
    }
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
        <h2 className="text-xl font-bold mb-4 text-gray-700">Registro de movimientos</h2>

        {mensaje && (
          <p className="mb-4 p-3 bg-gray-100 border border-gray-300 text-black rounded">
            {mensaje}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 mb-6">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, categoría, SKU o código de barras"
            className="border px-3 py-2 rounded w-full md:w-1/2"
          />
          <button
            onClick={buscarProducto}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Buscar
          </button>
          <button
            onClick={() => {
              setBusqueda('');
              setProductos(todosLosProductos);
            }}
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
          >
            Limpiar
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
            <thead className="bg-gray-200 text-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Nombre</th>
                <th className="px-4 py-2 text-left">SKU</th>
                <th className="px-4 py-2 text-left">Precio Unitario</th>
                <th className="px-4 py-2 text-left">Precio Compra</th>
                <th className="px-4 py-2 text-left">Proveedor</th>
                <th className="px-4 py-2 text-left">Categoría</th>
                <th className="px-4 py-2 text-left">Stock</th>
                <th className="px-4 py-2 text-left">Cantidad</th>
                <th className="px-4 py-2 text-left">Tipo</th>
                <th className="px-4 py-2 text-left">Acción</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr
                  key={p.id}
                  className={`border-t ${highlightIds.includes(p.id)
                      ? 'bg-red-100 text-red-600 font-bold'
                      : ''
                    }`}
                >
                  <td className="px-4 py-2 text-gray-700">{p.nombre}</td>
                  <td className="px-4 py-2 text-gray-700">{p.sku}</td>
                  <td className="px-4 py-2 text-gray-700">${p.precioUnitario}</td>
                  <td className="px-4 py-2 text-gray-700">${p.precioCompra}</td>
                  <td className="px-4 py-2 text-gray-700">{p.proveedor?.nombre}</td>
                  <td className="px-4 py-2 text-gray-700">{p.categoria?.nombre}</td>
                  <td className="px-4 py-2 text-gray-700">{p.stockActual}</td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      min={1}
                      value={cantidades[p.id] || 1}
                      onChange={(e) =>
                        setCantidades({
                          ...cantidades,
                          [p.id]: parseInt(e.target.value),
                        })
                      }
                      className="border px-2 py-1 rounded w-20"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <select
                      value={tiposMovimiento[p.id] || 'ENTRADA'}
                      onChange={(e) =>
                        setTiposMovimiento({
                          ...tiposMovimiento,
                          [p.id]: e.target.value,
                        })
                      }
                      className="border px-2 py-1 rounded"
                    >
                      <option value="ENTRADA">Entrada</option>
                      <option value="SALIDA">Salida</option>
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => registrarMovimiento(p.id)}
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      Registrar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Paginación */}
          <div className="flex justify-between items-center mt-4">
            <button
              disabled={pagina === 0}
              onClick={() => cargarProductos(pagina - 1)}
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
              onClick={() => cargarProductos(pagina + 1)}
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
};

export default RegistroMovimientos;