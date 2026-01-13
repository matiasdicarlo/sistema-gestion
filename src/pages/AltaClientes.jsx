import { useState } from "react";
import axios from "axios";
import ProtectedRoute from "../components/ProtectedRoute";
import LayoutComprobantes from "../components/LayoutComprobantes";
import {baseURL} from '../api/constants.js';

function AltaClientes() {
  const [formData, setFormData] = useState({
    razonSocial: "",
    nombreFantasia: "",
    cuit: "",
    condicionIva: "RESPONSABLE_INSCRIPTO",
    direccion: "",
    localidad: "",
    provincia: "",
    telefono: "",
    email: ""
  });

  const [mensaje, setMensaje] = useState("");
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
const registrarCliente = async (e) => {
  e.preventDefault(); 
  try {
    const res = await axios.post(`${baseURL}/api/clientes`, formData, { headers });
    setMensaje(`Cliente registrado con ID: ${res.data.id}`);
    setFormData({
      razonSocial: "",
      nombreFantasia: "",
      cuit: "",
      condicionIva: "RESPONSABLE_INSCRIPTO",
      direccion: "",
      localidad: "",
      provincia: "",
      telefono: "",
      email: ""
    });
  } catch (err) {
    console.error("Error al registrar cliente", err);

   if (err.response && err.response.data) {
      setMensaje(`Error al registrar cliente: ${err.response.data}`);
    } else {
      setMensaje("Error al registrar cliente.");
    }
  }
  
};

  return (
    <ProtectedRoute>
      <LayoutComprobantes>
    
          <h2 className="text-xl font-bold text-gray-700 mb-4">Registro de Clientes</h2>

          {mensaje && (
            <p className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded text-gray-800">
              {mensaje}
            </p>
          )}

        <form onSubmit={registrarCliente} className="max-w-6xl mx-auto px-4 bg-white  p-6 space-y-6 rounded shadow-md">
       
        <div className="border border-gray-300 rounded-md p-6">
            <input
              type="text"
              name="razonSocial"
              value={formData.razonSocial}
              onChange={handleChange}
              placeholder="Razón Social"
              className="border px-3 py-2 rounded"
            />
            <input
              type="text"
              name="nombreFantasia"
              value={formData.nombreFantasia}
              onChange={handleChange}
              placeholder="Nombre Fantasía"
              className="border px-3 py-2 rounded"
            />
            <input
              type="text"
              name="cuit"
              value={formData.cuit}
              onChange={handleChange}
              placeholder="CUIT"
              className="border px-3 py-2 rounded"
            />
            <select
              name="condicionIva"
              value={formData.condicionIva}
              onChange={handleChange}
              className="border px-3 py-2 rounded"
            >
              <option value="RESPONSABLE_INSCRIPTO">Responsable Inscripto</option>
              <option value="MONOTRIBUTO">Monotributo</option>
              <option value="EXENTO">Exento</option>
              <option value="CONSUMIDOR_FINAL">Consumidor Final</option>
            </select>
            <input
              type="text"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Dirección"
              className="border px-3 py-2 rounded"
            />
            <input
              type="text"
              name="localidad"
              value={formData.localidad}
              onChange={handleChange}
              placeholder="Localidad"
              className="border px-3 py-2 rounded"
            />
            <input
              type="text"
              name="provincia"
              value={formData.provincia}
              onChange={handleChange}
              placeholder="Provincia"
              className="border px-3 py-2 rounded"
            />
            <input
              type="text"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="Teléfono"
              className="border px-3 py-2 rounded"
            />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              className="border px-3 py-2 rounded"
            />
       
         </div>

        <div className="text-right">
          <button
            type="submit"
            className="mt-6 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Registrar Cliente
          </button>
          </div>
          </form>
      </LayoutComprobantes>
    </ProtectedRoute>
  );
}

export default AltaClientes;