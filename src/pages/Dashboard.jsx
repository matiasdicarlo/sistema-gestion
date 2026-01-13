import { Link } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";

function Dashboard() {
  const modulos = [
    {
      nombre: "Inventario",
      descripcion: "Gestión de productos, stock y reportes",
      ruta: "/dashboard-inventario",
      color: "bg-blue-400",
      icono: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
      </svg>

    },
    {
      nombre: "Flujo de Caja",
      descripcion: "Control de ingresos, egresos y balances",
      ruta: "/dashboard-flujo-caja",
      color: "bg-green-600",
      icono: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
      </svg>

    },
    {
      nombre: "Comprobantes",
      descripcion: "Generacion de comprobantes, remitos y recibos",
      ruta: "/dashboard-comprobantes",
      color: "bg-yellow-600",
      icono: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
      </svg>

    },
    {
      nombre: "",
      descripcion: "",
      ruta: "/dashboard",
      color: "bg-red-600",
      icono: ""
    }

  ];

  return (
    <ProtectedRoute>
      <Layout>
        <div className="flex flex-col items-center justify-center  bg-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">
            Selecciona un módulo
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {modulos.map((m) => (
              <Link
                key={m.nombre}
                to={m.ruta}
                className={`p-6 rounded-lg shadow-lg text-white ${m.color} hover:opacity-90 transition`}
              >
                <div className="text-4xl mb-4">{m.icono}</div>
                <h3 className="text-xl font-semibold">{m.nombre}</h3>
                <p className="text-sm mt-2">{m.descripcion}</p>
              </Link>
            ))}
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}

export default Dashboard;