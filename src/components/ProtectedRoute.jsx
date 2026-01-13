import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded shadow text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Acceso denegado</h2>
          <p className="text-gray-700">No tenés permiso para ver esta página.</p>
          <p className="text-sm text-gray-500 mt-2">Iniciá sesión para continuar.</p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;