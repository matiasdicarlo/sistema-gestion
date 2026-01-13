import React, { useState, useEffect } from "react";
import axios from "axios";
import ProtectedRoute from "../components/ProtectedRoute";
import LayoutComprobantes from "../components/LayoutComprobantes";
import {baseURL} from '../api/constants.js';



function ListaClientes() {
    const [clientes, setClientes] = useState([]);
    const [busquedaNombre, setBusquedaNombre] = useState("");
    const [busquedaId, setBusquedaId] = useState("");
    const [editando, setEditando] = useState(null); // ID del cliente en edición
    const [formEdit, setFormEdit] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [pagina, setPagina] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(0);

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const cargarClientes = async (paginaActual= 0) => {
        try {
            const res = await axios.get(`${baseURL}/api/clientes`, { headers });
            const data =Array.isArray(res.data) ? res.data : [];
            const size = 10;
            const inicio = paginaActual * size;
            const fin = inicio + size;
            const paginaData = data.slice(inicio, fin);
            setClientes(paginaData);
            setTotalPaginas(Math.ceil(data.length / size));
            setPagina(paginaActual);
        } catch (err) {
            console.error("Error al cargar clientes", err);
            setMensaje("Error al cargar clientes.");
        }
    };

    useEffect(() => {
        cargarClientes();
    }, []);

    const buscarPorNombre = async () => {
        if (!busquedaNombre.trim()) return;

        try {
            const res = await axios.get(`${baseURL}/api/clientes`, { headers });
            const data = Array.isArray(res.data) ? res.data : [];
            const filtro = busquedaNombre.toLowerCase();
            const exacto = data.find(c => c.razonSocial.toLowerCase() === filtro || c.nombreFantasia.toLowerCase() === filtro);

            if (exacto) {
                setClientes([exacto]);
            } else {
                const parciales = data.filter(c =>
                    c.razonSocial.toLowerCase().includes(filtro) ||
                    c.nombreFantasia.toLowerCase().includes(filtro)
                );
                setClientes(parciales);
            }

            setMensaje("");
        } catch (err) {
            console.error("Error al buscar cliente por nombre", err);
            const serverMsg = err.response?.data ? String(err.response.data) : "Error al buscar cliente.";
            setMensaje(serverMsg);
        }
    };


    const buscarPorId = async () => {
        if (!busquedaId.trim()) return;

        try {
            const res = await axios.get(`${baseURL}/api/clientes`, { headers });
            const data = Array.isArray(res.data) ? res.data : [];
            const filtro = busquedaId.trim();
            const exacto = data.find(
                c => String(c.id) === filtro || c.cuit === filtro
            );
            if (exacto) {           
                setClientes([exacto]);
            } else {
                const parciales = data.filter(
                    c => String(c.id).includes(filtro) || c.cuit.includes(filtro)
                );
                setClientes(parciales);
            }

            setMensaje("");
        } catch (err) {
            console.error("Error al buscar cliente por ID/CUIT", err);
            const serverMsg = err.response?.data
                ? String(err.response.data)
                : "Error al buscar cliente.";
            setMensaje(serverMsg);
        }
    };

    const editarCliente = (cliente) => {
        setEditando(cliente.id);
        setFormEdit({
            id: cliente.id,
            razonSocial: cliente.razonSocial || "",
            nombreFantasia: cliente.nombreFantasia || "",
            cuit: cliente.cuit || "",
            condicionIva: cliente.condicionIva || "CONSUMIDOR_FINAL",
            direccion: cliente.direccion || "",
            localidad: cliente.localidad || "",
            provincia: cliente.provincia || "",
            telefono: cliente.telefono || "",
            email: cliente.email || "",
            activo: cliente.activo,
        });
    };

    const guardarEdicion = async () => {
        try {
            await axios.put(`${baseURL}/api/clientes/${editando}`, formEdit, { headers });
            setMensaje("Cliente actualizado correctamente.");
            setEditando(null);
            await cargarClientes();
        } catch (err) {
            console.error("Error al actualizar cliente", err);
            const serverMsg = err.response?.data ? String(err.response.data) : "Error al actualizar cliente.";
            setMensaje(serverMsg);
        }
    };

    const eliminarCliente = async (id) => {
        const confirmar = window.confirm("¿Seguro que querés eliminar (lógicamente) este cliente?");
        if (!confirmar) return;
        try {
            await axios.delete(`${baseURL}/api/clientes/${id}`, { headers });
            setMensaje("Cliente eliminado correctamente.");
            await cargarClientes();
        } catch (err) {
            console.error("Error al eliminar cliente", err);
            const serverMsg = err.response?.data ? String(err.response.data) : "Error al eliminar cliente.";
            setMensaje(serverMsg);
        }
    };

    useEffect(() => {
        if (mensaje) {
            const timer = setTimeout(() => setMensaje(""), 8000);
            return () => clearTimeout(timer);
        }
    }, [mensaje]);

    return (
        <ProtectedRoute>
            <LayoutComprobantes>

                <h2 className="text-xl font-bold text-gray-700 mb-4">Lista de Clientes</h2>

                {mensaje && (
                    <p className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded text-gray-800">
                        {mensaje}
                    </p>
                )}

                {/* Buscadores */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                    <input
                        type="text"
                        value={busquedaNombre}
                        onChange={(e) => setBusquedaNombre(e.target.value)}
                        placeholder="Buscar por nombre"
                        className="border px-3 py-2 rounded w-full md:w-1/3"
                    />
                    <button
                        onClick={buscarPorNombre}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Buscar Nombre
                    </button>

                    <input
                        type="number"
                        value={busquedaId}
                        onChange={(e) => setBusquedaId(e.target.value)}
                        placeholder="Buscar Codigo o CUIT"
                        className="border px-3 py-2 rounded w-full md:w-1/4"
                    />
                    <button
                        onClick={buscarPorId}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Buscar 
                    </button>

                    <button
                        onClick={() => cargarClientes(pagina)}
                        className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                    >
                        Reset
                    </button>
                </div>

                {/* Tabla de clientes */}
                <div className="overflow-x-auto">
                    <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
                        <thead className="bg-gray-200 text-gray-700">
                            <tr>
                                <th className="px-4 py-2">Codigo de cliente</th>
                                <th className="px-4 py-2">Razón Social</th>
                                <th className="px-4 py-2">Nombre Fantasía</th>
                                <th className="px-4 py-2">CUIT</th>
                                <th className="px-4 py-2">IVA</th>
                                <th className="px-4 py-2">Activo</th>


                            </tr>
                        </thead>
                        <tbody>
                            {clientes.map((c) => (
                                <React.Fragment key={c.id}>
                                    {/* Fila superior */}
                                    <tr className="border-t bg-gray-50">
                                        <td className=" text-gray-700 px-4 py-2 font-semibold">{c.id}</td>
                                        <td className="text-gray-700 px-4 py-2">{editando === c.id ? (
                                            <input type="text" value={formEdit.razonSocial} onChange={(e) => setFormEdit({ ...formEdit, razonSocial: e.target.value })} className=" text-white border px-2 py-1 rounded w-full" />
                                        ) : c.razonSocial}</td>
                                        <td className=" text-gray-700 px-4 py-2">{editando === c.id ? (
                                            <input type="text" value={formEdit.nombreFantasia} onChange={(e) => setFormEdit({ ...formEdit, nombreFantasia: e.target.value })} className=" text-white border px-2 py-1 rounded w-full" />
                                        ) : c.nombreFantasia}</td>
                                        <td className=" text-gray-700 px-4 py-2">{c.cuit}</td>
                                        <td className="text-gray-700 px-4 py-2">{editando === c.id ? (
                                            <select value={formEdit.condicionIva} onChange={(e) => setFormEdit({ ...formEdit, condicionIva: e.target.value })} className="text-white border px-2 py-1 rounded w-full">
                                                <option value="RESPONSABLE_INSCRIPTO">Responsable Inscripto</option>
                                                <option value="MONOTRIBUTO">Monotributo</option>
                                                <option value="EXENTO">Exento</option>
                                                <option value="CONSUMIDOR_FINAL">Consumidor Final</option>
                                            </select>
                                        ) : c.condicionIva}</td>
                                        <td className="text-gray-700 px-4 py-2">{c.activo ? "Sí" : "No"}</td>
                                    </tr>

                                    {/* Fila inferior */}
                                    <tr className="border-b">
                                        <td colSpan={6} className="px-4 py-2 text-sm text-gray-700">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                <div><strong>Dirección:</strong> {editando === c.id ? (
                                                    <input type="text" value={formEdit.direccion} onChange={(e) => setFormEdit({ ...formEdit, direccion: e.target.value })} className="text-white border px-2 py-1 rounded w-full" />
                                                ) : c.direccion}</div>
                                                <div><strong>Localidad:</strong> {editando === c.id ? (
                                                    <input type="text" value={formEdit.localidad} onChange={(e) => setFormEdit({ ...formEdit, localidad: e.target.value })} className="text-white border px-2 py-1 rounded w-full" />
                                                ) : c.localidad}</div>
                                                <div><strong>Provincia:</strong> {editando === c.id ? (
                                                    <input type="text" value={formEdit.provincia} onChange={(e) => setFormEdit({ ...formEdit, provincia: e.target.value })} className="text-white border px-2 py-1 rounded w-full" />
                                                ) : c.provincia}</div>
                                                <div><strong>Teléfono:</strong> {editando === c.id ? (
                                                    <input type="text" value={formEdit.telefono} onChange={(e) => setFormEdit({ ...formEdit, telefono: e.target.value })} className="text-white border px-2 py-1 rounded w-full" />
                                                ) : c.telefono}</div>
                                                <div><strong>Email:</strong> {editando === c.id ? (
                                                    <input type="email" value={formEdit.email} onChange={(e) => setFormEdit({ ...formEdit, email: e.target.value })} className="text-white border px-2 py-1 rounded w-full" />
                                                ) : c.email}</div>
                                                <div className="flex gap-2 mt-2">
                                                    {editando === c.id ? (
                                                        <>
                                                            <button onClick={guardarEdicion} className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Guardar</button>
                                                            <button onClick={() => setEditando(null)} className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500">Cancelar</button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button onClick={() => editarCliente(c)} className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600">Editar</button>
                                                            <button onClick={() => eliminarCliente(c.id)} className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Eliminar</button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </React.Fragment>
                            ))}
                        </tbody>

                    </table>
                    {/* Paginación */}
                    <div className="flex justify-between items-center mt-4">
                        <button
                            disabled={pagina === 0}
                            onClick={() => cargarClientes(pagina - 1)}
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
                            onClick={() => cargarClientes(pagina + 1)}
                            className={`px-4 py-2 rounded ${pagina >= totalPaginas - 1
                                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                : "bg-gray-600 text-white hover:bg-gray-700"
                                }`}
                        >
                            Siguiente ▶
                        </button>
                    </div>
                </div>

            </LayoutComprobantes>
        </ProtectedRoute>
    );
}

export default ListaClientes;