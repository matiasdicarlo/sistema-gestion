import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import {baseURL} from '../api/constants.js';

function DashboardFlujoCaja() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificaciones, setNotificaciones] = useState([]);
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [totalProveedores, setTotalProveedores] = useState(0);
  const [estadoCaja, setEstadoCaja] = useState(null);
  const [initialAmount, setInitialAmount] = useState("");
  const [finalAmount, setFinalAmount] = useState("");
  const [balance, setBalance] = useState(null);
  const [balanceDia, setBalanceDia] = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [date, setDate] = useState("");
  const [tipoMovimiento, setTipoMovimiento] = useState("INGRESO");
  const [descripcionMovimiento, setDescripcionMovimiento] = useState("");
  const [montoMovimiento, setMontoMovimiento] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const cargarNotificaciones = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/notificaciones`, { headers });
      const data = Array.isArray(res.data) ? res.data : res.data ? [res.data] : [];
      setNotificaciones(data.filter((n) => n != null));
    } catch (err) {
      console.error('Error al cargar notificaciones', err);
    }
  };

  const marcarNotificacionesLeidas = async () => {
    try {
      const noLeidas = notificaciones.filter((n) => n && !n.esLeida);
      for (const n of noLeidas) {
        await axios.put(`${baseURL}/api/notificaciones/${n.id}`, {}, { headers });
      }
      setNotificaciones((prev) => prev.filter((n) => n && n.esLeida));
    } catch (err) {
      console.error('Error al marcar notificaciones como leídas', err);
    }
  };


  const cargarKPIs = async () => {
    try {
      const [itemsRes, proveedoresRes] = await Promise.all([
        axios.get(`${baseURL}/api/items/cantidad`, { headers }),
        axios.get(`${baseURL}/api/proveedores/cantidad`, { headers }),
      ]);

      setTotalItems(itemsRes.data || 0);
      setTotalProveedores(proveedoresRes.data || 0);
    } catch (err) {
      console.error('Error al cargar KPIs', err);
    }
  };
  const abrirCaja = async () => {
    try {
      const res = await axios.post(`${baseURL}/api/flujo-caja/abrir`, { initialAmount }, { headers });
      setEstadoCaja(res.data);
    } catch (err) {
      console.error("Error al abrir caja", err);
    }
  };

  const cerrarCaja = async () => {
    try {
      const res = await axios.post(`${baseURL}/api/flujo-caja/cerrar`, { finalAmount }, { headers });
      setEstadoCaja(res.data);
    } catch (err) {
      console.error("Error al cerrar caja", err);
    }
  };

  const consultarBalance = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/flujo-caja/balance?start=${start}&end=${end}`, { headers });
      setBalance(res.data);
    } catch (err) {
      console.error("Error al consultar balance", err);
    }
  };

  const consultarBalanceDia = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/flujo-caja/balance/dia?date=${date}`, { headers });
      setBalanceDia(res.data);
    } catch (err) {
      console.error("Error al consultar balance diario", err);
    }
  };

  const consultarMovimientos = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/flujo-caja/list?start=${start}&end=${end}`, { headers });
      setMovimientos(res.data);
    } catch (err) {
      console.error("Error al consultar movimientos", err);
    }
  };
  const registrarMovimiento = async () => {
    try {
      const body = {
        type: tipoMovimiento,
        description: descripcionMovimiento,
        amount: parseFloat(montoMovimiento),
      };
      const res = await axios.post(`${baseURL}/api/flujo-caja/register`, body, { headers });
      setMovimientos((prev) => [...prev, res.data]);
      setDescripcionMovimiento("");
      setMontoMovimiento("");
    } catch (err) {
      console.error("Error al registrar movimiento", err);
    }
  };

  useEffect(() => {
    cargarNotificaciones();
    cargarKPIs();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col w-screen">
        {/* Topbar */}
        <header className="bg-gradient-to-br from-white to-gray-800 text-white flex items-center justify-between px-4 py-2 z-50">
          <div className="flex items-center space-x-4">
            <button onClick={toggleSidebar} className="text-black text-2xl py-0 bg-inherit">
              ☰
            </button>
            <span className="font-mono text-lg">Limon Soft</span>
            <span className="text-lg"><Link to="/dashboard" className="text-white no-underline inline-flex gap-1 hover:text-gray-100"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
              Inicio</Link></span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="italic text-white text-sm hidden sm:block">migestion</div>

            {/* Campanita de notificaciones */}
            <button
              onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)}
              className="relative text-xl"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
            </svg>
              {notificaciones.some((n) => n && !n.esLeida) && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">
                  {notificaciones.filter((n) => n && !n.esLeida).length}
                </span>
              )}
            </button>

            <button
              onClick={handleLogout}
              className="bg-red-600 text-white text-xs px-3 py-1 rounded hover:bg-red-700 transition"
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        <div className="flex flex-1">
          {/* Sidebar */}
          <aside
            className={`bg-gray-900 text-white w-52 space-y-6 px-3 py-7 absolute inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
              } md:relative md:translate-x-0 transition duration-200 ease-in-out z-40 `}
          >
            <nav>
              <div>
                <h3 className="font-semibold mb-2 inline-flex gap-1"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
                </svg> Flujo de Caja</h3>
                <ul className="space-y-1 text-sm">
                  <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/flujo-caja/historial">Historial de caja</Link></li>
                  <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/flujo-caja/estadisticas">Estadisticas</Link></li>

                </ul>
              </div>

            </nav>
          </aside>

          {/* Main Content */}
          <main
            className="flex-1 bg-gray-100 p-6 overflow-auto"
            onClick={() => sidebarOpen && setSidebarOpen(false)}
          >
            {/* Panel de notificaciones */}
            {mostrarNotificaciones && (
              <div className="bg-white p-4 rounded shadow mb-4">
                <h4 className="text-lg text-gray-700 font-semibold mb-2 inline-flex gap-1"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
                </svg>
                  Notificaciones</h4>
                {notificaciones.length === 0 ? (
                  <p className="text-gray-700">No hay notificaciones nuevas.</p>
                ) : (
                  <ul className="space-y-2">
                    {notificaciones.map((n) => (
                      <li key={n.id} className="p-2 rounded bg-yellow-100">
                        <p className="text-gray-700">{n.mensaje}</p>
                        <p className="text-xs text-gray-600">
                          {new Date(n.fecha).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
                {notificaciones.length > 0 && (
                  <button
                    onClick={marcarNotificacionesLeidas}
                    className="mt-2 bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                  >
                    Marcar como leídas
                  </button>
                )}
              </div>
            )}
            <h1 className="text-xl font-bold mb-4 text-gray-800">Flujo de Caja</h1>
            {/* Estado de caja */}
            <div className="bg-white p-4 rounded shadow">
              <h3 className="text-lg font-semibold mb-2  text-gray-800">Estado de Caja</h3>
              {estadoCaja ? (
                <div>
                  <p className=" text-gray-800 inline-flex gap-1 px-2"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z" />
                  </svg>
                    Apertura: {new Date(estadoCaja.openedAt).toLocaleString()}</p>
                  <p className=" text-gray-800 inline-flex gap-1 px-2"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z" />
                  </svg>
                    Cierre: {estadoCaja.closedAt ? new Date(estadoCaja.closedAt).toLocaleString() : "Caja abierta"}</p>
                  <p className=" text-gray-800 inline-flex gap-1 px-2"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                    Monto inicial: {estadoCaja.initialAmount}</p>
                  <p className=" text-gray-800 inline-flex gap-1 px-2"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                    Monto final: {estadoCaja.finalAmount ?? "--"}</p>
                  <p className=" text-gray-800 inline-flex gap-1 px-2"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                    Estado: {estadoCaja.open ? "Abierta" : "Cerrada"}</p>
                </div>
              ) : (
                <p className=" text-gray-800">No hay caja abierta actualmente.</p>
              )}
            </div>

            {/* Apertura y cierre */}
            <div className="flex gap-4">
              <div className="bg-green-100 p-4 rounded shadow flex-1">
                <h3 className="font-semibold mb-2  text-gray-800">Abrir Caja</h3>
                <input
                  type="number"
                  value={initialAmount}
                  onChange={(e) => setInitialAmount(e.target.value)}
                  placeholder="Monto inicial"
                  className="border px-3 py-2 rounded w-full mb-2"
                />
                <button onClick={abrirCaja} className="bg-green-600 text-white px-4 py-2 rounded">
                  Abrir
                </button>
              </div>
              <div className="bg-red-100 p-4 rounded shadow flex-1">
                <h3 className="font-semibold mb-2  text-gray-800">Cerrar Caja</h3>
                <input
                  type="number"
                  value={finalAmount}
                  onChange={(e) => setFinalAmount(e.target.value)}
                  placeholder="Monto final"
                  className="border px-3 py-2 rounded w-full mb-2"
                />
                <button onClick={cerrarCaja} className="bg-red-600 text-white px-4 py-2 rounded">
                  Cerrar
                </button>
              </div>
            </div>

            {/* Balance */}
            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-semibold mb-2  text-gray-800">Balance</h3>
              <div className="flex gap-4 mb-2">
                <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className="border px-2 py-1 rounded" />
                <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className="border px-2 py-1 rounded" />
                <button onClick={consultarBalance} className="bg-blue-600 text-white px-4 py-2 rounded">Consultar</button>
              </div>
              {balance !== null && <p className=" text-gray-800">Balance en período: $ {balance}</p>}
              <div className="flex gap-4 mt-4">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border px-2 py-1 rounded" />
                <button onClick={consultarBalanceDia} className="bg-blue-600 text-white px-4 py-2 rounded">Balance del día</button>
              </div>
              {balanceDia !== null && <p className=" text-gray-800">Balance del día: $ {balanceDia}</p>}
            </div>

            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-semibold mb-2 text-gray-800">Registrar Movimiento</h3>
              {estadoCaja && estadoCaja.open ? (
                <div className="flex flex-col md:flex-row gap-4">
                  <select
                    value={tipoMovimiento}
                    onChange={(e) => setTipoMovimiento(e.target.value)}
                    className="border px-3 py-2 rounded"
                  >
                    <option value="INGRESO">Ingreso</option>
                    <option value="EGRESO">Egreso</option>
                  </select>
                  <input
                    type="text"
                    value={descripcionMovimiento}
                    onChange={(e) => setDescripcionMovimiento(e.target.value)}
                    placeholder="Descripción"
                    className="border px-3 py-2 rounded flex-1"
                  />
                  <input
                    type="number"
                    value={montoMovimiento}
                    onChange={(e) => setMontoMovimiento(e.target.value)}
                    placeholder="Monto"
                    className="border px-3 py-2 rounded"
                  />
                  <button
                    onClick={registrarMovimiento}
                    className="bg-yellow-600 text-white px-4 py-2 rounded"
                  >
                    Registrar
                  </button>
                </div>
              ) : (
                <p className="text-gray-600 inline-flex gap-1"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                  Debes abrir la caja para registrar movimientos.</p>
              )}
            </div>


            {/* Movimientos */}
            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-semibold mb-2  text-gray-800">Movimientos</h3>
              <table className="w-full table-auto border-collapse">
                <thead className="bg-gray-200">
                  <tr>
                    <th className="px-4 py-2  text-gray-800">Tipo</th>
                    <th className="px-4 py-2  text-gray-800">Descripción</th>
                    <th className="px-4 py-2 text-gray-800">Monto</th>
                    <th className="px-4 py-2 text-gray-800">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.map((m) => (
                    <tr key={m.id} className="border-t">
                      <td className="px-4 py-2 text-gray-800">{m.type}</td>
                      <td className="px-4 py-2  text-gray-800">{m.description}</td>
                      <td className="px-4 py-2 text-gray-800">{m.amount}$</td>
                      <td className="px-4 py-2  text-gray-800">{new Date(m.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default DashboardFlujoCaja;