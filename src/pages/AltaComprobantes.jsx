import React, { useState, useEffect } from "react";
import axios from "axios";
import ProtectedRoute from "../components/ProtectedRoute";
import LayoutComprobantes from "../components/LayoutComprobantes";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import {baseURL} from '../api/constants.js';


function AltaComprobantes() {
    const [clienteBusqueda, setClienteBusqueda] = useState("");
    const [sugerencias, setSugerencias] = useState([]);
    const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
    const [tipo, setTipo] = useState("RECIBO");
    const [observaciones, setObservaciones] = useState("");
    const [items, setItems] = useState([]);
    const [nuevoItem, setNuevoItem] = useState({ descripcion: "", cantidad: 1, precioUnitario: 0 });
    const [comprobante, setComprobante] = useState(null);
    const [empresa, setEmpresa] = useState(null);
    const [mensaje, setMensaje] = useState("");

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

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

    // Seleccionar cliente de la lista
    const seleccionarCliente = (cliente) => {
        setClienteSeleccionado(cliente);
        setClienteBusqueda(cliente.razonSocial || cliente.nombreFantasia);
        setSugerencias([]);
    };


    const agregarItem = () => {
        const { descripcion, cantidad, precioUnitario } = nuevoItem;
        if (!descripcion.trim()) return;
        if (cantidad <= 0 || precioUnitario <= 0) return;
        setItems(prev => [...prev, { descripcion: descripcion.trim(), cantidad, precioUnitario }]);
        setNuevoItem({ descripcion: "", cantidad: 1, precioUnitario: 0 });
    };

    const eliminarItem = (idx) => {
        setItems(prev => prev.filter((_, i) => i !== idx));
    };

    const totalCalculado = items.reduce((acc, it) => acc + it.cantidad * it.precioUnitario, 0);

    const crearComprobante = async () => {
        if (!clienteSeleccionado) {
            setMensaje("Debe seleccionar un cliente.");
            return;
        }
        if (!items.length) {
            setMensaje("Debe agregar al menos un ítem.");
            return;
        }
        try {
            const body = {
                tipo,
                clienteId: clienteSeleccionado.id,
                observaciones,
                items
            };
            const res = await axios.post(`${baseURL}/api/comprobantes`, body, { headers });
            setComprobante(res.data);
            setMensaje("Comprobante creado correctamente.");
            setClienteSeleccionado(null);
            setClienteBusqueda("");
            setSugerencias([]);
            setTipo("RECIBO");
            setObservaciones("");
            setItems([]);
            setNuevoItem({ descripcion: "", cantidad: 1, precioUnitario: 0 });

        } catch (err) {
            console.error("Error al crear comprobante", err);
            const serverMsg = err.response?.data ? String(err.response.data) : "Error al crear comprobante.";
            setMensaje(serverMsg);
        }
    };

    const descargarPDF = () => {
        if (!comprobante || !empresa) return;

        const doc = new jsPDF({ unit: "pt", format: "a4" });

        // --- Encabezado empresa ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text(empresa.nombreFantasia || empresa.razonSocial || "Empresa", 40, 40);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(`CUIT: ${empresa.cuit}`, 40, 60);
        doc.text(`${empresa.direccion}, ${empresa.localidad}, ${empresa.provincia}`, 40, 75);
        doc.text(`Tel: ${empresa.telefono} | Email: ${empresa.email}`, 40, 90);

        // --- Datos comprobante/cliente ---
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


        // --- Tabla de ítems ---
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

        // --- Total ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text(
            `Total: $ ${Number(comprobante.total).toFixed(2)}`,
            40,
            doc.lastAutoTable.finalY + 30
        );

        // --- Footer ---
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text("Gracias por su preferencia.", 40, 800);

        doc.save(`${comprobante.numero}.pdf`);
    };

    useEffect(() => {
        if (mensaje) {
            const t = setTimeout(() => setMensaje(""), 8000);
            return () => clearTimeout(t);
        }
    }, [mensaje]);

    return (
        <ProtectedRoute>
            <LayoutComprobantes>

                <h2 className="text-xl font-bold text-gray-700 mb-4">Crear Comprobante</h2>

                {mensaje && (
                    <p className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded text-gray-800">
                        {mensaje}
                    </p>
                )}
                <div className="max-w-4xl mx-auto px-4 py-6  bg-white space-y-6 rounded shadow-md">
                    <div className="border border-x-gray-400 rounded-md p-4">
                        <div className="relative mb-4">
                            <input
                                type="text"
                                value={clienteBusqueda}
                                onChange={(e) => buscarSugerencias(e.target.value)}
                                placeholder="Buscar cliente por ID, CUIT o Nombre/Razón Social"
                                className="border px-3 py-2 rounded w-full"
                            />

                            {sugerencias.length > 0 && (
                                <ul className="absolute z-10 bg-white text-gray-700 border rounded w-full mt-1 max-h-40 overflow-y-auto shadow-md">
                                    {sugerencias.map((c) => (
                                        <li
                                            key={c.id}
                                            onClick={() => seleccionarCliente(c)}
                                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                        >
                                            {c.razonSocial || c.nombreFantasia} — CUIT: {c.cuit}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {clienteSeleccionado && (
                            <div className="mb-4 p-3 border rounded text-gray-700 bg-gray-50">
                                <p><strong>Cliente:</strong> {clienteSeleccionado.razonSocial || clienteSeleccionado.nombreFantasia}</p>
                                <p><strong>CUIT:</strong> {clienteSeleccionado.cuit}</p>
                            </div>
                        )}


                        {/* Tipo de comprobante */}
                        <div className="mb-4">
                            <label className="mr-2 font-semibold text-gray-700">Tipo:</label>
                            <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="border px-2 py-1 rounded">
                                <option value="RECIBO">Recibo</option>
                                <option value="REMITO">Remito</option>
                            </select>
                        </div>

                        {/* Observaciones */}
                        <div className="mb-4">
                            <textarea
                                value={observaciones}
                                onChange={(e) => setObservaciones(e.target.value)}
                                placeholder="Observaciones"
                                className="border px-3 py-2 rounded w-full"
                            />
                        </div>

                        {/* Items */}
                        <div className="mb-4">
                            <h3 className="font-semibold mb-2 text-gray-700">Ítems</h3>
                            <div className="flex flex-wrap gap-2 mb-3">
                                <input
                                    type="text"
                                    value={nuevoItem.descripcion}
                                    onChange={(e) => setNuevoItem({ ...nuevoItem, descripcion: e.target.value })}
                                    placeholder="Descripción"
                                    className="border px-2 py-1 rounded flex-1 min-w-[200px]"
                                />
                                <h3 className="font-semibold mb-2 text-gray-700">Cantidad</h3>
                                <input
                                    type="number"
                                    min={1}
                                    value={nuevoItem.cantidad}
                                    onChange={(e) => setNuevoItem({ ...nuevoItem, cantidad: parseInt(e.target.value || "1") })}
                                    placeholder="Cantidad"
                                    className="border px-2 py-1 rounded w-24"
                                />
                                <h3 className="font-semibold mb-2 text-gray-700">Valor</h3>
                                <input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={nuevoItem.precioUnitario}
                                    onChange={(e) => setNuevoItem({ ...nuevoItem, precioUnitario: parseFloat(e.target.value || "0") })}
                                    placeholder="Valor Unitario"
                                    className="border px-2 py-1 rounded w-36"
                                />
                                <button
                                    onClick={agregarItem}
                                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                                >
                                    Agregar
                                </button>
                            </div>

                            <table className="w-full table-auto border-collapse">
                                <thead className="bg-gray-300">
                                    <tr>
                                        <th className="px-3 py-2 text-left text-gray-700">Descripción</th>
                                        <th className="px-3 py-2 text-right  text-gray-700">Cantidad</th>
                                        <th className="px-3 py-2 text-right  text-gray-700">Precio Unitario</th>
                                        <th className="px-3 py-2 text-right  text-gray-700">Subtotal</th>
                                        <th className="px-3 py-2  text-gray-700">Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((it, idx) => (
                                        <tr key={idx} className="border-t">
                                            <td className="px-3 py-2  text-gray-700">{it.descripcion}</td>
                                            <td className="px-3 py-2 text-right  text-gray-700 ">{it.cantidad}</td>
                                            <td className="px-3 py-2 text-right  text-gray-700">$ {Number(it.precioUnitario).toFixed(2)}</td>
                                            <td className="px-3 py-2 text-right  text-gray-700">$ {(it.cantidad * it.precioUnitario).toFixed(2)}</td>
                                            <td className="px-3 py-2 text-center">
                                                <button
                                                    onClick={() => eliminarItem(idx)}
                                                    className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                                                >
                                                    Quitar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    <tr className="border-t bg-gray-100">
                                        <td colSpan={3} className="px-3 py-2 font-semibold text-right  text-gray-700">Total</td>
                                        <td className="px-3 py-2 font-semibold text-right  text-gray-700">$ {totalCalculado.toFixed(2)}</td>
                                        <td />
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Botones principales */}
                        <div className="flex gap-3">
                            <button
                                onClick={crearComprobante}
                                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
                            >
                                Crear Comprobante
                            </button>
                            {comprobante && (
                                <button
                                    onClick={descargarPDF}
                                    className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-black"
                                >
                                    Descargar PDF
                                </button>
                            )}
                        </div>

                        {/* Mostrar comprobante creado */}
                        {comprobante && (
                            <div className="mt-6 p-4 border rounded bg-gray-50">
                                <h3 className="font-bold mb-2 text-gray-700">Comprobante generado</h3>
                                <p className="text-gray-700"><strong>Número:</strong> {comprobante.numero}</p>
                                <p className="text-gray-700"><strong>Tipo:</strong> {comprobante.tipo}</p>
                                <p className="text-gray-700"><strong>Cliente:</strong> {comprobante.clienteNombre} </p>
                                <p className="text-gray-700"><strong>Fecha:</strong> {new Date(comprobante.fecha).toLocaleString()}</p>
                                <p className="text-gray-700"><strong>Total:</strong> $ {Number(comprobante.total).toFixed(2)}</p>

                                <ul className="text-gray-700 list-disc pl-6 mt-2">
                                    {comprobante.items.map((it, idx) => (
                                        <li key={idx}>
                                            {it.descripcion} — {it.cantidad} x $ {Number(it.precioUnitario).toFixed(2)} = $ {Number(it.subtotal).toFixed(2)}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </LayoutComprobantes>
        </ProtectedRoute>
    );
}

export default AltaComprobantes;