import { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';

const AltaProducto = () => {
  const [formData, setFormData] = useState({
    sku: '',
    nombre: '',
    descripcion: '',
    marca: '',
    modelo: '',
    codigoBarras: '',
    unidadMedida: '',
    precioUnitario: '',
    precioCompra: '',
    stockMinimo: '',
    stockMaximo: '',
    stockActual: '',
    ubicacionInterna: '',
    proveedorId: '',
    categoriaId: '',
  });

  const [proveedores, setProveedores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [mensaje, setMensaje] = useState('');


  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    const fetchData = async () => {
      try {
        const [resProveedores, resCategorias] = await Promise.all([
          axios.get(`${baseURL}/api/proveedores`, { headers }),
          axios.get(`${baseURL}/api/categorias`, { headers }),
        ]);
        setProveedores(resProveedores.data);
        setCategorias(resCategorias.data);
      } catch (err) {
        console.error('Error al cargar proveedores o categorías', err);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const payload = {
      ...formData,
      precioUnitario: parseFloat(formData.precioUnitario),
      precioCompra: parseFloat(formData.precioCompra),
      stockMinimo: parseInt(formData.stockMinimo),
      stockMaximo: parseInt(formData.stockMaximo),
      stockActual: parseInt(formData.stockActual),
      proveedor: { id: parseInt(formData.proveedorId) },
      categoria: { id: parseInt(formData.categoriaId) },
    };

    try {
      await axios.post(`${baseURL}/api/items`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setMensaje('Producto agregado correctamente.');
      setFormData({
        sku: '',
        nombre: '',
        descripcion: '',
        marca: '',
        modelo: '',
        codigoBarras: '',
        unidadMedida: '',
        precioUnitario: '',
        precioCompra: '',
        stockMinimo: '',
        stockMaximo: '',
        stockActual: '',
        ubicacionInterna: '',
        proveedorId: '',
        categoriaId: '',
      });
    } catch (err) {
      setMensaje('Error al agregar el producto.');
      console.error(err);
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
 
          <h2 className="text-xl font-bold mb-2 text-gray-600">Alta de producto</h2>
          <p className="text-gray-600 mb-6">Complete los datos del nuevo ítem</p>

          {mensaje && <p className="mb-4 p-3 bg-gray-100 border border-gray-300 text-black rounded">{mensaje}</p>}

          <form onSubmit={handleSubmit} className="max-w-6xl mx-auto px-4 bg-white  p-6 space-y-6 rounded shadow-md">
          
            {/* Sección: Datos generales */}
            <div className="border border-gray-300 rounded-md p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Datos generales</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'sku', label: 'SKU' },
                  { name: 'nombre', label: 'Nombre' },
                  { name: 'descripcion', label: 'Descripción' },
                  { name: 'marca', label: 'Marca' },
                  { name: 'modelo', label: 'Modelo' },
                  { name: 'codigoBarras', label: 'Código de Barras', optional: true  },
                  { name: 'unidadMedida', label: 'Unidad de Medida' },
                  { name: 'precioUnitario', label: 'Precio Unitario', type: 'number' },
                  { name: 'precioCompra', label: 'Precio de Compra', type: 'number' },
                ].map(({ name, label, type = 'text', optional = false }) => (
                  <div key={name}>
                    <label className="block mb-1 text-gray-600 text-sm font-semibold">{label}</label>
                    <input
                      name={name}
                      type={type}
                      value={formData[name]}
                      onChange={handleChange}
                      className="w-full border px-3 py-2 rounded"
                      placeholder={`Ingrese ${label.toLowerCase()}`}
                      required={!optional} 
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Sección: Stock */}
            <div className="border border-gray-300 rounded-md p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Información de stock</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'stockMinimo', label: 'Stock Mínimo', type: 'number' },
                  { name: 'stockMaximo', label: 'Stock Máximo', type: 'number' },
                  { name: 'stockActual', label: 'Stock Actual', type: 'number' },
                ].map(({ name, label, type }) => (
                  <div key={name}>
                    <label className="block mb-1 text-gray-600 text-sm font-semibold">{label}</label>
                    <input
                      name={name}
                      type={type}
                      value={formData[name]}
                      onChange={handleChange}
                      className="w-full border px-3 py-2 rounded"
                      placeholder={`Ingrese ${label.toLowerCase()}`}
                      required
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Sección: Ubicación y relaciones */}
            <div className="border border-gray-300 rounded-md p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Ubicación y relaciones</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-gray-600 text-sm font-semibold">Ubicación Interna</label>
                  <input
                    name="ubicacionInterna"
                    value={formData.ubicacionInterna}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                    placeholder="Ej: Estante A1"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-gray-600 text-sm font-semibold">Proveedor</label>
                  <select
                    name="proveedorId"
                    value={formData.proveedorId}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                    required
                  >
                    <option value="">Seleccione un proveedor</option>
                    {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-gray-600 text-sm font-semibold">Categoría</label>
                  <select
                    name="categoriaId"
                    value={formData.categoriaId}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                    required
                  >
                    <option value="">Seleccione una categoría</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Botón */}
            <div className="text-right">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
              >
                Agregar
              </button>
            </div>
         
          </form>
     
      </LayoutInventario>
    </ProtectedRoute>
  );
};

export default AltaProducto;