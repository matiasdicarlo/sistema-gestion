import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {baseURL} from '../api/constants.js';

export default function LayoutComprobantes({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const [notificaciones, setNotificaciones] = useState([]);
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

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

  useEffect(() => {
    cargarNotificaciones();

  }, []);

  return (
    <div className="min-h-screen flex flex-col w-screen overflow-x-hidden">
      {/* Header */}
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
          className={`bg-gray-900 text-white w-52 space-y-6 py-7 px-2 absolute inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } md:relative md:translate-x-0 transition duration-200 ease-in-out z-40`}
        >
          <nav>
            <div>
              <h3 className="font-semibold mb-2"><Link className="text-white hover:text-yellow-300 inline-flex gap-1 cursor-pointer" to="/dashboard-comprobantes"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 9.75h4.875a2.625 2.625 0 0 1 0 5.25H12M8.25 9.75 10.5 7.5M8.25 9.75 10.5 12m9-7.243V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0c1.1.128 1.907 1.077 1.907 2.185Z" />
              </svg>
                Atras</Link></h3>
            </div>
            <div>
              <h3 className="font-semibold mb-2 inline-flex gap-1"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
              </svg> Comprobantes</h3>
              <ul className="space-y-1 text-sm">
                <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/comprobantes/alta">Alta Comrpobantes</Link></li>
                <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/comprobantes/historial">Historial de Comprobantes</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold  mt-6 mb-2 inline-flex gap-1"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
                Clientes</h3>
              <ul className="space-y-1 text-sm">
                <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/clientes/alta">Alta Clientes</Link></li>
                <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/clientes/listado">Listado de Clientes</Link></li>
              </ul>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main
          className="flex-1 bg-gray-100 p-6 overflow-auto min-w-0"
          onClick={() => sidebarOpen && setSidebarOpen(false)}
        >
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


          {children}
        </main>

      </div>
    </div>
  );
}
