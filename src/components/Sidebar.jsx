import { Link } from 'react-router-dom'

const Sidebar = ({ sidebarOpen }) => (
              <aside className={`bg-gray-900 text-white w-64 space-y-6 py-7 px-2 absolute inset-y-0 left-0 transform ${
                sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } md:relative md:translate-x-0 transition duration-200 ease-in-out z-40`}>
      <nav>
          <div>
            <h3 className="font-semibold mb-2">📦 Productos</h3>
            <ul className="space-y-1 text-sm">
              <li className="hover:text-yellow-300 cursor-pointer">Alta de productos</li>
              <li className="hover:text-yellow-300 cursor-pointer">Listado de productos</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mt-6 mb-2">🏪 Proveedores</h3>
            <ul className="space-y-1 text-sm">
              <li className="hover:text-yellow-300 cursor-pointer"><Link to="/proveedores/alta">Alta de proveedores</Link></li>
              <li className="hover:text-yellow-300 cursor-pointer">Listado de proveedores</li>
            </ul>
          </div>
          </nav>
        </aside>
)

export default Sidebar
