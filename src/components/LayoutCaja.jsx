
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {baseURL} from '../api/constants.js';

export default function LayoutCaja({ children }) {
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
                 <h3 className="font-semibold mb-2 inline-flex gap-1"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
      </svg> Flujo de Caja</h3>
            <ul className="space-y-1 text-sm">
                <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/dashboard-flujo-caja">Caja diaria</Link></li>
              <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/flujo-caja/historial">Historial de caja</Link></li>
              <li><Link className="text-white hover:text-yellow-300 cursor-pointer" to="/flujo-caja/estadisticas">Estadisticas</Link></li>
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
