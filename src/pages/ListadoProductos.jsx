import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import JsBarcode from 'jsbarcode';
import LayoutInventario from '../components/LayoutInventario';
import ProtectedRoute from '../components/ProtectedRoute';
import {baseURL} from '../api/constants.js';


const ListadoProductos = () => {
    const [productos, setProductos] = useState([]);
    const [todosLosProductos, setTodosLosProductos] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [editando, setEditando] = useState(null);
    const [formEdit, setFormEdit] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [mostrarModalStock, setMostrarModalStock] = useState(false);
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);
    const [stockEdit, setStockEdit] = useState({ stockMinimo: '', stockMaximo: '' });
    const [pagina, setPagina] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(0);


    const [mostrarModalCodigo, setMostrarModalCodigo] = useState(false);
    const [codigoSeleccionado, setCodigoSeleccionado] = useState('');

    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        cargarProductos();
    }, []);

    const cargarProductos = async (paginaActual = 0) => {
        try {
            const res = await axios.get(`${baseURL}/api/items`, { headers });
            setTodosLosProductos(res.data);
            const size = 8;
            const inicio = paginaActual * size;
            const fin = inicio + size;
            const paginaData = res.data.slice(inicio, fin);
            setProductos(paginaData);
            setTotalPaginas(Math.ceil(res.data.length / size));
            setPagina(paginaActual);
        } catch (err) {
            console.error('Error al cargar productos', err);
        }
    };

    const buscarProducto = () => {
        const filtro = busqueda.toLowerCase();
        const resultado = todosLosProductos.filter((p) =>
            p.nombre.toLowerCase().includes(filtro) ||
            p.sku.toLowerCase().includes(filtro) ||
            p.codigoBarras.toLowerCase().includes(filtro)
        );
        setProductos(resultado);
    };

    const iniciarEdicion = (producto) => {
        setEditando(producto.id);
        setFormEdit({ ...producto });
    };

    const cancelarEdicion = () => {
        setEditando(null);
        setFormEdit({});
    };

    const guardarCambios = async () => {
        try {
            await axios.put(`${baseURL}/api/items/${editando}`, formEdit, { headers });
            setMensaje('Producto actualizado correctamente.');
            setEditando(null);
            cargarProductos();
        } catch (err) {
            console.error('Error al actualizar producto', err);
            setMensaje('Error al actualizar producto.');
        }
    };

    const eliminarProducto = async (id) => {
        if (!window.confirm('¿Está seguro que desea eliminar este producto?')) return;
        try {
            await axios.delete(`${baseURL}/api/items/${id}`, { headers });
            setMensaje('Producto eliminado correctamente.');
            cargarProductos();
        } catch (err) {
            console.error('Error al eliminar producto', err);
            setMensaje('Error al eliminar producto.');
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

                <h2 className="text-xl font-bold mb-4 text-gray-700">Listado de productos</h2>

                {mensaje && <p className="mb-4 p-3 bg-gray-100 border border-gray-300 text-black rounded">{mensaje}</p>}

                <div className="flex items-center gap-4 mb-6">
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre, SKU o código de barras"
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
                                <th className="px-4 py-2 text-left">Código de Barras</th>
                                <th className="px-4 py-2 text-left">Precio Unitario</th>
                                <th className="px-4 py-2 text-left">Precio Compra</th>
                                <th className="px-4 py-2 text-left">Stock</th>
                                <th className="px-4 py-2 text-left">Ubicacion</th>
                                <th className="px-4 py-2 text-left">Proveedor</th>
                                <th className="px-4 py-2 text-left">Categoría</th>
                                <th className="px-4 py-2 text-left">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productos.map((p) => (
                                <tr key={p.id} className="border-t">
                                    {editando === p.id ? (
                                        <>
                                            <td className="px-4 py-2">
                                                <input
                                                    value={formEdit.nombre}
                                                    onChange={(e) => setFormEdit({ ...formEdit, nombre: e.target.value })}
                                                    className="border px-2 py-1 rounded w-full"
                                                />
                                            </td>

                                            <td className="px-4 py-2">
                                                <input
                                                    value={formEdit.sku}
                                                    onChange={(e) => setFormEdit({ ...formEdit, sku: e.target.value })}
                                                    className="border px-2 py-1 rounded w-full"
                                                />
                                            </td>

                                            <td className="px-4 py-2">
                                                <input
                                                    value={formEdit.codigoBarras}
                                                    onChange={(e) => setFormEdit({ ...formEdit, codigoBarras: e.target.value })}
                                                    className="border px-2 py-1 rounded w-full"
                                                />
                                            </td>

                                            <td className="px-4 py-2">
                                                <input
                                                    type="number"
                                                    value={formEdit.precioUnitario}
                                                    onChange={(e) => setFormEdit({ ...formEdit, precioUnitario: parseFloat(e.target.value) })}
                                                    className="border px-2 py-1 rounded w-full"
                                                />
                                            </td>

                                            <td className="px-4 py-2">
                                                <input
                                                    type="number"
                                                    value={formEdit.precioCompra}
                                                    onChange={(e) => setFormEdit({ ...formEdit, precioCompra: parseFloat(e.target.value) })}
                                                    className="border px-2 py-1 rounded w-full"
                                                />
                                            </td>

                                            <td className="px-4 py-2">
                                                <input
                                                    type="number"
                                                    value={formEdit.stockActual}
                                                    onChange={(e) => setFormEdit({ ...formEdit, stockActual: parseInt(e.target.value) })}
                                                    className="border px-2 py-1 rounded w-full"
                                                />
                                            </td>

                                             <td className="px-4 py-2">
                                                <input
                                                    value={formEdit.ubicacionInterna}
                                                    onChange={(e) => setFormEdit({ ...formEdit, ubicacionInterna: e.target.value })}
                                                    className="border px-2 py-1 rounded w-full"
                                                />
                                            </td>

                                            <td className="text-gray-700 px-4 py-2">{p.proveedor?.nombre}</td>
                                            <td className="text-gray-700 px-4 py-2">{p.categoria?.nombre}</td>

                                            <td className="px-4 py-2">
                                                <div className="flex gap-2">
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
                                            <td className="text-gray-700 px-4 py-2">{p.sku}</td>

                                            {/* Código con botón para abrir modal */}
                                            <td className="text-gray-700 px-4 py-2 flex items-center gap-3">
                                                {p.codigoBarras}
                                                <button
                                                    onClick={() => {
                                                        setCodigoSeleccionado(p.codigoBarras);
                                                        setMostrarModalCodigo(true);
                                                    }}
                                                    className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 text-sm"
                                                >
                                                    Ver
                                                </button>
                                            </td>

                                            <td className="text-gray-700 px-4 py-2">${p.precioUnitario}</td>
                                            <td className="text-gray-700 px-4 py-2">${p.precioCompra}</td>
                                            <td className="text-gray-700 px-4 py-2">{p.stockActual}</td>
                                            <td className="text-gray-700 px-4 py-2">{p.ubicacionInterna}</td>
                                            <td className="text-gray-700 px-4 py-2">{p.proveedor?.nombre}</td>
                                            <td className="text-gray-700 px-4 py-2">{p.categoria?.nombre}</td>

                                            <td className="text-gray-700 px-4 py-2">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setProductoSeleccionado(p);
                                                            setStockEdit({
                                                                stockMinimo: p.stockMinimo,
                                                                stockMaximo: p.stockMaximo,
                                                            });
                                                            setMostrarModalStock(true);
                                                        }}
                                                        className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700"
                                                    >
                                                        Alertas
                                                    </button>
                                                    <button
                                                        onClick={() => iniciarEdicion(p)}
                                                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        onClick={() => eliminarProducto(p.id)}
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


                {/* Modal STOCK */}
                {mostrarModalStock && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                            <h3 className="text-lg font-semibold mb-4 text-gray-700">Editar stock de {productoSeleccionado?.nombre}</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600">Stock Mínimo</label>
                                    <input
                                        type="number"
                                        value={stockEdit.stockMinimo}
                                        onChange={(e) => setStockEdit({ ...stockEdit, stockMinimo: parseInt(e.target.value) })}
                                        className="w-full border px-3 py-2 rounded"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600">Stock Máximo</label>
                                    <input
                                        type="number"
                                        value={stockEdit.stockMaximo}
                                        onChange={(e) => setStockEdit({ ...stockEdit, stockMaximo: parseInt(e.target.value) })}
                                        className="w-full border px-3 py-2 rounded"
                                    />
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    onClick={() => setMostrarModalStock(false)}
                                    className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={async () => {
                                        try {
                                            await axios.put(`${baseURL}/api/items/${productoSeleccionado.id}`, {
                                                ...productoSeleccionado,
                                                stockMinimo: stockEdit.stockMinimo,
                                                stockMaximo: stockEdit.stockMaximo,
                                            }, { headers });
                                            setMensaje('Stock actualizado correctamente.');
                                            setMostrarModalStock(false);
                                            cargarProductos();
                                        } catch (err) {
                                            console.error('Error al actualizar stock', err);
                                            setMensaje('Error al actualizar stock.');
                                        }
                                    }}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                >
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* MODAL CÓDIGO DE BARRAS */}
                {mostrarModalCodigo && (
                    <CodeBarModal
                        codigo={codigoSeleccionado}
                        onClose={() => setMostrarModalCodigo(false)}
                    />
                )}

            </LayoutInventario>
        </ProtectedRoute>
    );
};

// ================================
// COMPONENTE DEL MODAL DEL CÓDIGO
// ================================
const CodeBarModal = ({ codigo, onClose }) => {
    const svgRef = useRef();

    useEffect(() => {
        if (svgRef.current) {
            JsBarcode(svgRef.current, codigo, {
                format: "CODE128",
                lineColor: "#000",
                width: 2,
                height: 80,
                displayValue: true
            });
        }
    }, [codigo]);

    const imprimir = () => {
        const ventana = window.open('', '_blank');
        ventana.document.write(`
        <html>
        <head>
            <title>Imprimir Código de Barras</title>
            <style>
                @page {
                    size: 50mm 25mm;
                    margin: 0;
                }

                html, body {
                    width: 50mm;
                    height: 25mm;
                    margin: 0;
                    padding: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .label {
                    width: 50mm;
                    height: 25mm;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }

                svg {
                    width: 48mm;
                    height: auto;
                }
            </style>
        </head>
        <body>
            <div class="label">
                ${svgRef.current.outerHTML}
            </div>
            <script>
                window.print();
                window.close();
            </script>
        </body>
        </html>
    `);
        ventana.document.close();
    };




    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-semibold mb-4 text-gray-700">
                    Código de barras: {codigo}
                </h3>

                <div className="flex justify-center mb-4">
                    <svg ref={svgRef}></svg>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                    >
                        Cerrar
                    </button>
                    <button
                        onClick={imprimir}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                        Imprimir
                    </button>
                </div>
            </div>

        </div>
    );
};

export default ListadoProductos;
