import React, { useEffect, useState } from "react";
import axios from "axios";
import ProtectedRoute from "../components/ProtectedRoute";
import LayoutInventario from "../components/LayoutInventario";
import {baseURL} from '../api/constants.js';

function ActualizarPrecios() {
  const [proveedores, setProveedores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);

  const [proveedorFiltro, setProveedorFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  const [formulaCompra, setFormulaCompra] = useState("");
  const [formulaVenta, setFormulaVenta] = useState("");

  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // Cargar combos
  useEffect(() => {
    const cargarFiltros = async () => {
      try {
        const provRes = await axios.get(`${baseURL}/api/proveedores`, { headers });
        setProveedores(Array.isArray(provRes.data) ? provRes.data : []);
        const catRes = await axios.get(`${baseURL}/api/categorias`, { headers });
        setCategorias(Array.isArray(catRes.data) ? catRes.data : []);
      } catch (err) {
        console.error("Error al cargar proveedores/categorías", err);
        setMensaje("Error al cargar proveedores/categorías.");
      }
    };
    cargarFiltros();
  }, []);

  // Cargar productos según filtros
  const cargarProductos = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/items`, {
        headers,
        params: {
          proveedorId: proveedorFiltro || undefined,
          categoriaId: categoriaFiltro || undefined
        }
      });
      const data = Array.isArray(res.data) ? res.data : [];
      // Normalización defensiva (evitar undefined en campos)
      const normalizados = data.map((p) => ({
        ...p,
        precioCompra: Number(p.precioCompra ?? p.precioUnitario ?? 0),
        precioUnitario: Number(p.precioUnitario ?? p.precioCompra ?? 0),
        precioVenta: Number(p.precioVenta ?? p.precioUnitario ?? 0),
        proveedorId: p.proveedorId ?? p.proveedor?.id ?? null,
        categoriaId: p.categoriaId ?? p.categoria?.id ?? null,
      }));
      setProductos(normalizados);
      setSeleccionados([]);
    } catch (err) {
      console.error("Error al cargar productos", err);
      setMensaje("Error al cargar productos.");
    }
  };

  // Selección individual
  const toggleSeleccion = (id) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  // Seleccionar todos
  const seleccionarTodos = () => {
    if (seleccionados.length === productos.length && productos.length > 0) {
      setSeleccionados([]);
    } else {
      setSeleccionados(productos.map((p) => p.id));
    }
  };

  // Parser seguro y simple de fórmula (Pr como variable)
  // Soporta + - * / () y números decimales; reemplaza "Pr" por valor y evalúa con Function.
  const evaluarFormula = (formula, precioActual) => {
    const trimmed = formula.trim();
    if (!trimmed) return precioActual;
    // Reemplazar "Pr" (insensible a mayúsculas/minúsculas) por el valor
    const expr = trimmed.replace(/Pr/gi, String(precioActual));
    // Validar caracteres permitidos para evitar ejecución peligrosa
    if (!/^[0-9\.\+\-\*\/\(\)\s]+$/.test(expr)) {
      throw new Error("Fórmula inválida: solo se permiten números, + - * / y paréntesis.");
    }
    // Evaluación controlada
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${expr});`);
    const result = fn();
    if (!isFinite(result)) throw new Error("Resultado no finito en fórmula.");
    return result;
  };

  // Aplicar fórmulas sobre seleccionados
  const aplicarFormula = () => {
    try {
      setProductos((prev) =>
        prev.map((p) => {
          if (!seleccionados.includes(p.id)) return p;

          const nuevoCompra = formulaCompra
            ? evaluarFormula(formulaCompra, Number(p.precioCompra))
            : p.precioCompra;

          const nuevoVenta = formulaVenta
            ? evaluarFormula(formulaVenta, Number(p.precioVenta))
            : p.precioVenta;

          return {
            ...p,
            precioCompra: Number(nuevoCompra),
            precioVenta: Number(nuevoVenta),
            // Si usás precioUnitario como venta, lo sincronizo opcionalmente:
            precioUnitario: Number(nuevoVenta ?? p.precioUnitario),
          };
        })
      );
      setMensaje("Fórmula aplicada a seleccionados.");
    } catch (err) {
      console.error("Error al aplicar fórmula", err);
      setMensaje(String(err.message || "Error al aplicar fórmula."));
    }
  };

  // Edición directa por celda (precio compra/venta)
  const actualizarPrecioCampo = (id, campo, valor) => {
    setProductos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [campo]: Number(valor) } : p))
    );
  };

  // Guardar cambios por producto (PUT /api/items/{idproducto})
  const guardarCambios = async () => {
    const aGuardar = productos.filter((p) => seleccionados.includes(p.id));
    if (aGuardar.length === 0) {
      setMensaje("No hay productos seleccionados para guardar.");
      return;
    }

    setGuardando(true);
    try {
      for (const p of aGuardar) {
        const body = {
          sku: p.sku ?? p.codigo ?? "",
          nombre: p.nombre ?? "",
          descripcion: p.descripcion ?? "",
          marca: p.marca ?? "",
          modelo: p.modelo ?? "",
          codigoBarras: p.codigoBarras ?? "",
          codigoQR: p.codigoQR ?? "",
          unidadMedida: p.unidadMedida ?? "unidad",
          precioUnitario: Number(p.precioVenta ?? p.precioUnitario ?? 0),
          precioCompra: Number(p.precioCompra ?? 0),
          stockMinimo: Number(p.stockMinimo ?? 0),
          stockMaximo: Number(p.stockMaximo ?? 0),
          stockActual: Number(p.stockActual ?? 0),
          ubicacionInterna: p.ubicacionInterna ?? "",
          proveedor: { id: p.proveedorId ?? p.proveedor?.id ?? null },
          categoria: { id: p.categoriaId ?? p.categoria?.id ?? null },
        };

        await axios.put(`${baseURL}/api/items/${p.id}`, body, { headers });
      }

      setMensaje("Precios actualizados correctamente.");
      setGuardando(false);
      // Opcional: recargar para reflejar datos de backend
      // await cargarProductos();
    } catch (err) {
      console.error("Error al guardar cambios", err);
      setGuardando(false);
      setMensaje("Error al guardar cambios. Revisa datos y vuelve a intentar.");
    }
  };

  // Limpiar filtros
  const limpiarFiltros = () => {
    setProveedorFiltro("");
    setCategoriaFiltro("");
    setProductos([]);
    setSeleccionados([]);
    setMensaje("");
  };

  return (
    <ProtectedRoute>
      <LayoutInventario>
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Actualización masiva de precios</h2>

          {mensaje && (
            <p className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded text-gray-800">
              {mensaje}
            </p>
          )}

          {/* Filtros */}
          <div className="flex flex-wrap items-end gap-4 mb-4">
            <div className="flex flex-col">
              <label className="text-sm text-gray-600">Proveedor</label>
              <select
                value={proveedorFiltro}
                onChange={(e) => setProveedorFiltro(e.target.value)}
                className="border px-2 py-1 rounded min-w-[220px]"
              >
                <option value="">Todos</option>
                {proveedores.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-sm text-gray-600">Categoría</label>
              <select
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
                className="border px-2 py-1 rounded min-w-[220px]"
              >
                <option value="">Todas</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={cargarProductos}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Filtrar
            </button>

            <button
              onClick={limpiarFiltros}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Limpiar filtros
            </button>
          </div>

          {/* Tabla productos */}
          <table className="w-full table-auto border-collapse bg-white shadow-md rounded">
            <thead className="bg-gray-200 text-gray-700">
              <tr>
                <th className="px-4 py-2">
                  <input
                    type="checkbox"
                    checked={seleccionados.length === productos.length && productos.length > 0}
                    onChange={seleccionarTodos}
                  />
                </th>
                <th className="px-4 py-2">Código</th>
                <th className="px-4 py-2">Nombre</th>
                <th className="px-4 py-2">Proveedor</th>
                <th className="px-4 py-2">Categoría</th>
                <th className="px-4 py-2">Precio compra</th>
                <th className="px-4 py-2">Precio venta</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-2 text-center text-gray-700">
                    <input
                      type="checkbox"
                      checked={seleccionados.includes(p.id)}
                      onChange={() => toggleSeleccion(p.id)}
                    />
                  </td>
                  <td className="px-4 py-2 text-gray-700">{p.sku ?? p.codigo ?? p.id}</td>
                  <td className="px-4 py-2 text-gray-700">{p.nombre}</td>
                  <td className="px-4 py-2 text-gray-700">{p.proveedorNombre ?? p.proveedor?.nombre ?? "-"}</td>
                  <td className="px-4 py-2 text-gray-700">{p.categoriaNombre ?? p.categoria?.nombre ?? "-"}</td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="0.01"
                      value={Number(p.precioCompra ?? 0)}
                      onChange={(e) => actualizarPrecioCampo(p.id, "precioCompra", e.target.value)}
                      className="border px-2 py-1 rounded w-32 text-right"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="0.01"
                      value={Number(p.precioVenta ?? p.precioUnitario ?? 0)}
                      onChange={(e) => actualizarPrecioCampo(p.id, "precioVenta", e.target.value)}
                      className="border px-2 py-1 rounded w-32 text-right"
                    />
                  </td>
                </tr>
              ))}
              {productos.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-center text-gray-500" colSpan={7}>
                    No hay productos para mostrar. Ajustá los filtros y presioná “Filtrar”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Fórmulas */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-sm text-gray-600">Fórmula Precio Compra</label>
              <input
                type="text"
                value={formulaCompra}
                onChange={(e) => setFormulaCompra(e.target.value)}
                placeholder="Ej: Pr*1.10  |  Pr-50  |  Pr + (Pr*0.08)"
                className="border px-3 py-2 rounded"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm text-gray-600">Fórmula Precio Venta</label>
              <input
                type="text"
                value={formulaVenta}
                onChange={(e) => setFormulaVenta(e.target.value)}
                placeholder="Ej: Pr*1.20  |  Pr+200"
                className="border px-3 py-2 rounded"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-4">
            <button
              onClick={aplicarFormula}
              className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
              disabled={seleccionados.length === 0}
            >
              Aplicar fórmula a seleccionados
            </button>

            <button
              onClick={guardarCambios}
              className={`px-4 py-2 rounded text-white ${guardando ? "bg-gray-500" : "bg-green-600 hover:bg-green-700"}`}
              disabled={guardando || seleccionados.length === 0}
            >
              {guardando ? "Guardando..." : "Actualizar precios"}
            </button>
          </div>
        </div>
      </LayoutInventario>
    </ProtectedRoute>
  );
}

export default ActualizarPrecios;