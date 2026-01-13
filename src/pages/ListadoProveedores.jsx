import { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';

const ListadoProveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [todosLosProveedores, setTodosLosProveedores] = useState([]);
  const [pagina, setPagina] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState(null);
  const [formEdit, setFormEdit] = useState({
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
  });
  const [mensaje, setMensaje] = useState('');
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    cargarProveedores();
  }, []);

  const cargarProveedores = async (paginaActual=0) => {
    try {
      const res = await axios.get(`${baseURL}/api/proveedores`, { headers });
      setTodosLosProveedores(res.data);
      const size = 10;
      const inicio = paginaActual * size;
      const fin = inicio + size;
      const paginaData = res.data.slice(inicio, fin);
      setProveedores(paginaData);
      setTotalPaginas(Math.ceil(res.data.length / size));
      setPagina(paginaActual);
    } catch (err) {
      console.error('Error al cargar proveedores', err);
    }
  };

  const buscarProveedor = () => {
    const filtro = busqueda.toLowerCase();
    const resultado = todosLosProveedores.filter((p) =>
      p.nombre.toLowerCase().includes(filtro)
    );
    setProveedores(resultado);
  };


  const iniciarEdicion = (proveedor) => {
    setEditando(proveedor.id);
    setFormEdit({
      nombre: proveedor.nombre,
      telefono: proveedor.telefono,
      email: proveedor.email,
      direccion: proveedor.direccion,
      activo: proveedor.activo,

    });
  };

  const cancelarEdicion = () => {
    setEditando(null);
    setFormEdit({ nombre: '', telefono: '', email: '', direccion: '' });
  };

  const guardarCambios = async () => {
    try {
      await axios.put(`${baseURL}/api/proveedores/${editando}`, formEdit, { headers });
      setMensaje('Proveedor actualizado correctamente.');
      setEditando(null);
      cargarProveedores();
    } catch (err) {
      console.error('Error al actualizar proveedor', err);
      setMensaje('Error al actualizar proveedor.');
    }
  };

  const eliminarProveedor = async (id) => {
    if (!window.confirm('¿Está seguro que desea eliminar este proveedor?')) return;
    try {
      await axios.delete(`${baseURL}/api/proveedores/${id}`, { headers });
      setMensaje('Proveedor eliminado correctamente.');
      cargarProveedores();
    } catch (err) {
      console.error('Error al eliminar proveedor', err);
      setMensaje('Error al eliminar proveedor.');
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

        <h2 className="text-xl font-bold mb-4 text-gray-700">Listado de proveedores</h2>

        {mensaje && <p className="mb-4 p-3 bg-gray-100 border border-gray-300 text-black rounded">{mensaje}</p>}

        <div className="flex items-center gap-4 mb-6">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre"
            className="border px-3 py-2 rounded w-full md:w-1/2"
          />
          <button
            onClick={buscarProveedor}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Buscar
          </button>
          <button
            onClick={() => {
              setBusqueda('');
              setProveedores(todosLosProveedores);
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
                <th className="px-4 py-2 text-left">Teléfono</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Dirección</th>
                <th className="px-4 py-2 text-left">Estado</th>
                <th className="px-4 py-2 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proveedores.map((p) => (
                <tr key={p.id} className="border-t">
                  {editando === p.id ? (
                    <>
                      <td className="px-4 py-2">
                        <input
                          name="nombre"
                          value={formEdit.nombre}
                          onChange={(e) => setFormEdit({ ...formEdit, nombre: e.target.value })}
                          className="border px-2 py-1 rounded w-full"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          name="telefono"
                          value={formEdit.telefono}
                          onChange={(e) => setFormEdit({ ...formEdit, telefono: e.target.value })}
                          className="border px-2 py-1 rounded w-full"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          name="email"
                          value={formEdit.email}
                          onChange={(e) => setFormEdit({ ...formEdit, email: e.target.value })}
                          className="border px-2 py-1 rounded w-full"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          name="direccion"
                          value={formEdit.direccion}
                          onChange={(e) => setFormEdit({ ...formEdit, direccion: e.target.value })}
                          className="border px-2 py-1 rounded w-full"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="checkbox"
                          checked={formEdit.activo}
                          onChange={(e) => setFormEdit({ ...formEdit, activo: e.target.checked })}
                        />
                      </td>
                      <td className="px-4 py-2 space-x-2">
                        <div className='flex gap-2'>
                          <button
                            onClick={guardarCambios}
                            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={cancelarEdicion}
                            className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500"
                          >
                            Cancelar
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="text-gray-700 px-4 py-2">{p.nombre}</td>
                      <td className="text-gray-700  px-4 py-2">{p.telefono}</td>
                      <td className="text-gray-700  px-4 py-2">{p.email}</td>
                      <td className="text-gray-700  px-4 py-2">{p.direccion}</td>
                      <td className="text-gray-700  px-4 py-2">{p.activo ? 'Sí' : 'No'}</td>
                      <td className="text-gray-700  px-4 py-2 space-x-2">
                        <div className='flex gap-2'>
                          <button
                            onClick={() => iniciarEdicion(p)}
                            className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => eliminarProveedor(p.id)}
                            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {/* Paginación */}
          <div className="flex justify-between items-center mt-4">
            <button
              disabled={pagina === 0}
              onClick={() => cargarProveedores(pagina - 1)}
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
              onClick={() => cargarProveedores(pagina + 1)}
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

export default ListadoProveedores;