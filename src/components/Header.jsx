
const Header = ({ toggleSidebar }) => (
<header className="bg-gradient-to-br from-yellow-500 to-black text-white flex items-center justify-between px-4 py-2 z-50">
        <div className="flex items-center space-x-4">
           <button onClick={toggleSidebar} className="text-black text-2xl py-0 bg-inherit">
            ☰
          </button>
          <span className="font-mono text-lg">Limon Soft</span>
          <span className="text-sm">🏠Inicio</span>
        </div>
        <div className="italic text-white text-sm hidden sm:block">miInventario</div>
      </header>
)

export default Header