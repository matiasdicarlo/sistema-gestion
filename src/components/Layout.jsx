import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {baseURL} from '../api/constants.js';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };



  return (
    <div className="min-h-screen flex flex-col w-screen overflow-x-hidden">
      {/* Header */}
      <header className="bg-gradient-to-br from-white to-gray-700 text-white flex items-center justify-between px-4 py-2 z-50">
        <div className="flex items-center space-x-4">
          <button onClick={toggleSidebar} className="text-black text-2xl py-0 bg-inherit">
            ☰
          </button>
          <span className="font-mono text-lg">Limon Soft</span>
          <span className="text-lg"><Link to="/dashboard" className="text-white no-underline inline-flex gap-1 hover:text-gray-100"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
            Inicio</Link></span>
          <span className="text-lg"><Link to="/configuraciones" className="text-white no-underline inline-flex gap-1 hover:text-gray-100"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437 1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008Z" />
          </svg>Configuraciones</Link></span>

        </div>

        <div className="flex items-center space-x-4">
          <div className="italic text-white text-sm hidden sm:block">migestion</div>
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


        {/* Main Content */}
        <main
          className="flex-1 bg-gray-100 p-6 overflow-auto min-w-0"
          onClick={() => sidebarOpen && setSidebarOpen(false)}
        >
          {children}
        </main>

      </div>
    </div>
  );
}
