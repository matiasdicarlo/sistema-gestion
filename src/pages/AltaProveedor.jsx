
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import { useState, useEffect } from 'react';
import LayoutInventario from '../components/LayoutInventario';
import {baseURL} from '../api/constants.js';



const AltaProveedor = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
   const toggleSidebar = () => {
  setSidebarOpen(!sidebarOpen);}
  
  const [formData, setFormData] = useState({
    nombre: '',
    contacto: '',
    email: '',
    direccion: '',
    activo: true,
  });

  const [mensaje, setMensaje] = useState('');

  const handleChange = (e) => {
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    });
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      const res = await axios.post(`${baseURL}/api/proveedores`, formData, {
        headers: {
          Authorization: `Bearer ${token}`
        },
      });
      setMensaje('Proveedor agregado correctamente.');
      setFormData({ nombre: '', contacto: '', email: '', direccion: '' });
    } catch (err) {
      setMensaje('Error al agregar el proveedor.');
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
      <h2 className="text-xl font-bold mb-2 text-gray-600">Alta de proveedor</h2>
      <p className="text-gray-600 mb-6">Por favor complete los datos correspondientes</p>

     {mensaje && <p className="mb-4 p-3 bg-gray-100 border border-gray-300 text-black rounded">{mensaje}</p>}

      <form onSubmit={handleSubmit} className="max-w-6xl mx-auto px-4 bg-white  p-6 space-y-6 rounded shadow-md">
         <div className="border border-gray-300 rounded-md p-4">
        <div>
          <label className="block mb-1 text-gray-600 text-sm font-semibold">Nombre</label>
          <input
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            placeholder="Ingrese el nombre"
            required
          />
        </div>
        <div>
          <label className="block mb-1 text-gray-600 text-sm font-semibold">Contacto</label>
          <input
            name="contacto"
            value={formData.contacto}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            placeholder="Ingrese el número de teléfono"
            required
          />
        </div>
        <div>
          <label className="block mb-1 text-gray-600 text-sm font-semibold">Email</label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            placeholder="Ingrese el email de contacto"
            required
          />
        </div>
        <div>
          <label className="block mb-1 text-gray-600 text-sm font-semibold">Dirección</label>
          <input
            name="direccion"
            value={formData.direccion}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            placeholder="Ingrese la dirección"
            required
          />
        </div>
        </div>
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

export default AltaProveedor;
