import React, { useState, useEffect } from "react";
import axios from "axios";
import ProtectedRoute from "../components/ProtectedRoute";
import LayoutComprobantes from "../components/LayoutComprobantes";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import {baseURL} from '../api/constants.js';

function HistorialComprobantes() {
    const [comprobantes, setComprobantes] = useState([]);
    const [pagina, setPagina] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(0);

    const [tipoFiltro, setTipoFiltro] = useState("");
    const [fechaFiltro, setFechaFiltro] = useState("");
    const [clienteBusqueda, setClienteBusqueda] = useState("");
    const [sugerencias, setSugerencias] = useState([]);
    const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

    const [empresa, setEmpresa] = useState(null);
    const [mensaje, setMensaje] = useState("");

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    // cargar config empresa
    useEffect(() => {
        const cargarConfig = async () => {
            try {
                const res = await axios.get(`${baseURL}/api/config`, { headers });
                setEmpresa(res.data);
            } catch (err) {
                console.error("Error al cargar config", err);
            }
        };
        cargarConfig();
    }, []);

    const cargarComprobantes = async (paginaActual = 0) => {
        try {
            const res = await axios.get(`${baseURL}/api/comprobantes`, { headers });
            const data = Array.isArray(res.data) ? res.data : [];
            let filtrados = data;
            if (tipoFiltro) {
                filtrados = filtrados.filter(c => c.tipo === tipoFiltro);
            }
            if (fechaFiltro) {
                filtrados = filtrados.filter(c => c.fecha.startsWith(fechaFiltro));
            }
            if (clienteSeleccionado) {
                filtrados = filtrados.filter(c => c.clienteId === clienteSeleccionado.id);
            }
            // ordenar por fecha descendente
            const ordenados = filtrados.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
            const size = 10;
            const inicio = paginaActual * size;
            const fin = inicio + size;
            const paginaData = ordenados.slice(inicio, fin);

            setComprobantes(paginaData);
            setTotalPaginas(Math.ceil(ordenados.length / size));
            setPagina(paginaActual);
        } catch (err) {
            console.error("Error al cargar comprobantes", err);
            setMensaje("Error al cargar comprobantes.");
        }
    };
    useEffect(() => {
        cargarComprobantes();
    }, [tipoFiltro, fechaFiltro, clienteSeleccionado]);

    // autocomplete cliente
    const buscarSugerencias = async (texto) => {
        setClienteBusqueda(texto);
        if (!texto.trim()) {
            setSugerencias([]);
            return;
        }
        try {
            const res = await axios.get(`${baseURL}/api/clientes`, { headers });
            const data = Array.isArray(res.data) ? res.data : [];
            const filtro = texto.toLowerCase();
            const coincidencias = data.filter(
                c =>
                    String(c.id).includes(filtro) ||
                    c.cuit.includes(filtro) ||
                    c.razonSocial?.toLowerCase().includes(filtro) ||
                    c.nombreFantasia?.toLowerCase().includes(filtro)
            );
            setSugerencias(coincidencias.slice(0, 5));
        } catch (err) {
            console.error("Error al buscar sugerencias", err);
        }
    };

    const seleccionarCliente = (cliente) => {
        setClienteSeleccionado(cliente);
        setClienteBusqueda(cliente.razonSocial || cliente.nombreFantasia);
        setSugerencias([]);
    };

    // descargar comprobante en PDF
    const descargarPDF = async (id) => {
        try {
            const res = await axios.get(`${baseURL}/api/comprobantes/${id}`, { headers });
            const comprobante = res.data;

            const doc = new jsPDF({ unit: "pt", format: "a4" });

            // Encabezado empresa
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text(empresa?.nombreFantasia || empresa?.razonSocial || "Empresa", 40, 40);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.text(`CUIT: ${empresa?.cuit}`, 40, 60);
            doc.text(`${empresa?.direccion}, ${empresa?.localidad}, ${empresa?.provincia}`, 40, 75);
            doc.text(`Tel: ${empresa?.telefono} | Email: ${empresa?.email}`, 40, 90);

            // Datos comprobante
            doc.autoTable({
                startY: 120,
                head: [["Comprobante", "Fecha", "Cliente", "Observaciones"]],
                body: [[
                    `${comprobante.tipo} ${comprobante.numero}`,
                    new Date(comprobante.fecha).toLocaleString(),
                    comprobante.clienteNombre,
                    comprobante.observaciones || "-"
                ]],
                styles: { fontSize: 10, halign: "left" },
                headStyles: { fillColor: [220, 220, 220] }
            });

            // Items
            const itemsBody = comprobante.items.map(it => [
                it.descripcion,
                it.cantidad,
                `$ ${Number(it.precioUnitario).toFixed(2)}`,
                `$ ${Number(it.subtotal).toFixed(2)}`
            ]);

            doc.autoTable({
                startY: doc.lastAutoTable.finalY + 20,
                head: [["Descripción", "Cantidad", "Valor", "Subtotal"]],
                body: itemsBody,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [200, 200, 200] }
            });

            // Total
            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.text(
                `Total: $ ${Number(comprobante.total).toFixed(2)}`,
                40,
                doc.lastAutoTable.finalY + 30
            );

            doc.save(`${comprobante.numero}.pdf`);
        } catch (err) {
            console.error("Error al descargar comprobante", err);
            setMensaje("Error al descargar comprobante.");
        }
    };

    return (
        <ProtectedRoute>
            <LayoutComprobantes>

                <h2 className="text-xl font-bold text-gray-700 mb-4">Historial de Comprobantes</h2>

                <div className="max-w-6xl mx-auto px-4 py-6">

                    {/* Filtros */}
                    <div className="flex flex-wrap gap-4 mb-6">
                        <select value={tipoFiltro} onChange={(e) => setTipoFiltro(e.target.value)} className="border px-2 py-1 rounded">
                            <option value="">Todos</option>
                            <option value="RECIBO">Recibo</option>
                            <option value="REMITO">Remito</option>
                        </select>

                        <input
                            type="date"
                            value={fechaFiltro}
                            onChange={(e) => setFechaFiltro(e.target.value)}
                            className="border px-2 py-1 rounded"
                        />

                        <div className="relative">
                            <input
                                type="text"
                                value={clienteBusqueda}
                                onChange={(e) => buscarSugerencias(e.target.value)}
                                placeholder="Filtrar por cliente"
                                className="border px-2 py-2 rounded"
                            />
                            {sugerencias.length > 0 && (
                                <ul className="absolute z-10 bg-white border rounded w-full mt-1 max-h-40 overflow-y-auto shadow-md text-gray-700">
                                    {sugerencias.map((c) => (
                                        <li
                                            key={c.id}
                                            onClick={() => seleccionarCliente(c)}
                                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                        >
                                            {c.razonSocial} - {c.nombreFantasia} — CUIT: {c.cuit}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Botón limpiar filtros */}
                        <button
                            onClick={() => {
                                setTipoFiltro("");
                                setFechaFiltro("");
                                setClienteBusqueda("");
                                setClienteSeleccionado(null);
                                setSugerencias([]);
                                cargarComprobantes(0); 
                            }}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            Limpiar filtros
                        </button>

                    </div>

                    {/* Tabla comprobantes */}
                    <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
                        <thead className="bg-gray-200 text-gray-700">
                            <tr>
                                <th className="px-4 py-2">Número</th>
                                <th className="px-4 py-2">Tipo</th>
                                <th className="px-4 py-2">Cliente</th>
                                <th className="px-4 py-2">Fecha</th>
                                <th className="px-4 py-2">Total</th>
                                <th className="px-4 py-2">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comprobantes.map((c) => (
                                <tr key={c.id} className="border-t">
                                    <td className="px-4 py-2 text-gray-700">{c.numero}</td>
                                    <td className="px-4 py-2 text-gray-700">{c.tipo}</td>
                                    <td className="px-4 py-2 text-gray-700">{c.clienteNombre}</td>
                                    <td className="px-4 py-2 text-gray-700">
                                        {new Date(c.fecha).toLocaleDateString()} {new Date(c.fecha).toLocaleTimeString()}
                                    </td>
                                    <td className="px-4 py-2 text-right  text-gray-700">$ {Number(c.total).toFixed(2)}</td>
                                    <td className="px-4 py-2 text-center">
                                        <button
                                            onClick={() => descargarPDF(c.id)}
                                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                                        >
                                            Descargar PDF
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
                            onClick={() => cargarComprobantes(pagina - 1)}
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
                            onClick={() => cargarComprobantes(pagina + 1)}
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

export default HistorialComprobantes;