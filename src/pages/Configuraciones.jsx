import React, { useState, useEffect } from "react";
import axios from "axios";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";
import {baseURL} from '../api/constants.js';

function Configuraciones() {
  const [config, setConfig] = useState(null);
  const [formData, setFormData] = useState({
    razonSocial: "",
    nombreFantasia: "",
    cuit: "",
    condicionIva: "",
    direccion: "",
    localidad: "",
    provincia: "",
    telefono: "",
    email: ""
  });
  const [mensaje, setMensaje] = useState("");
  const [editando, setEditando] = useState(false);


  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  
  useEffect(() => {
    const cargarConfig = async () => {
      try {
        const res = await axios.get(`${baseURL}/api/config`, { headers });
        if (res.data) {
          setConfig(res.data);
          setFormData(res.data);
        }
      } catch (err) {
        console.error("Error al cargar config", err);
      }
    };
    cargarConfig();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const guardarConfig = async () => {
    try {
      let res;
      if (config) {
        res = await axios.put(`${baseURL}/api/config`, formData, { headers });
        setMensaje("Configuraciones actualizadas correctamente.");
      } else {
        res = await axios.post(`${baseURL}/api/config`, formData, { headers });
        setMensaje("Configuraciones creadas correctamente.");
      }
      setConfig(res.data);
      setFormData(res.data);
      setEditando(false);
    } catch (err) {
      console.error("Error al guardar config", err);
      setMensaje("Error al guardar configuraciones.");
    }
  };

  useEffect(() => {
    if (mensaje) {
      const t = setTimeout(() => setMensaje(""), 5000);
      return () => clearTimeout(t);
    }
  }, [mensaje]);

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-6">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Configuraciones del Sistema</h2>

          {mensaje && (
            <p className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded text-gray-800">
              {mensaje}
            </p>
          )}

          {!editando && config ? (
            // Vista de solo lectura
            <div className="bg-white shadow-md rounded p-4 text-gray-700">
              <p><strong>Razón Social:</strong> {config.razonSocial}</p>
              <p><strong>Nombre Fantasía:</strong> {config.nombreFantasia}</p>
              <p><strong>CUIT:</strong> {config.cuit}</p>
              <p><strong>Condición IVA:</strong> {config.condicionIva}</p>
              <p><strong>Dirección:</strong> {config.direccion}</p>
              <p><strong>Localidad:</strong> {config.localidad}</p>
              <p><strong>Provincia:</strong> {config.provincia}</p>
              <p><strong>Teléfono:</strong> {config.telefono}</p>
              <p><strong>Email:</strong> {config.email}</p>

              <div className="mt-4">
                <button
                  onClick={() => setEditando(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Editar Configuraciones
                </button>
              </div>
            </div>
          ) : (
            // Formulario de edición/creación
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" name="razonSocial" value={formData.razonSocial} onChange={handleChange} placeholder="Razón Social" className="border px-3 py-2 rounded" />
                <input type="text" name="nombreFantasia" value={formData.nombreFantasia} onChange={handleChange} placeholder="Nombre Fantasía" className="border px-3 py-2 rounded" />
                <input type="text" name="cuit" value={formData.cuit} onChange={handleChange} placeholder="CUIT" className="border px-3 py-2 rounded" />
                <select name="condicionIva" value={formData.condicionIva} onChange={handleChange} className="border px-3 py-2 rounded">
                  <option value="">Condición IVA</option>
                  <option value="RESPONSABLE_INSCRIPTO">Responsable Inscripto</option>
                  <option value="MONOTRIBUTO">Monotributo</option>
                  <option value="EXENTO">Exento</option>
                </select>
                <input type="text" name="direccion" value={formData.direccion} onChange={handleChange} placeholder="Dirección" className="border px-3 py-2 rounded" />
                <input type="text" name="localidad" value={formData.localidad} onChange={handleChange} placeholder="Localidad" className="border px-3 py-2 rounded" />
                <input type="text" name="provincia" value={formData.provincia} onChange={handleChange} placeholder="Provincia" className="border px-3 py-2 rounded" />
                <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} placeholder="Teléfono" className="border px-3 py-2 rounded" />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" className="border px-3 py-2 rounded" />
              </div>

              <div className="mt-6 flex gap-4">
                <button
                  onClick={guardarConfig}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  {config ? "Guardar Cambios" : "Guardar Configuraciones"}
                </button>
                {config && (
                  <button
                    onClick={() => {
                      setFormData(config);
                      setEditando(false);
                    }}
                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}

export default Configuraciones;