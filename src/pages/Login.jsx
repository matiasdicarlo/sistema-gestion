import { useState } from 'react';
import { loginUser } from '../api/auth';
import { useNavigate } from 'react-router-dom';
import {baseURL} from '../api/constants.js';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await loginUser(email, password);

    if (res.status === 200 && res.data.token) {
      console.log('Token recibido:', res.data.token);
      localStorage.setItem("token", res.data.token);
      console.log('Redirigiendo a dashboard...');
      navigate('/dashboard');
    } else {
      setError('Respuesta inesperada del servidor');
    }
  } catch (err) {
    console.error('Error en login:', err);
    setError('Usuario o contraseña incorrectos');
  }
};




  return (
    <div className="flex min-h-screen w-screen">
      {/*  */}
      <div className="hidden lg:flex w-1/2 h-screen bg-gradient-to-br from-white to-gray-800 text-white flex-col justify-between p-10">
        <div>
          <h1 className="text-2xl font-mono text-gray-500">Limon Soft</h1>
        </div>
        <div>
          <h2 className="text-4xl font-light italic">migestion</h2>
        </div>
      </div>

      {/* Login form */}
      <div className="flex flex-col bg-white justify-center items-center w-full lg:w-1/2 p-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-8 rounded-md shadow-md border border-dashed border-purple-300">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Login</h2>

          {error && <p className="text-red-500 mb-4">{error}</p>}

          <label className="block mb-2 text-sm font-semibold text-gray-600">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="usuario@email.com"
            required
          />

          <label className="block mb-2 text-sm font-semibold text-gray-600">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 mb-6 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="••••••••"
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
          >
            Login now
          </button>
        </form>

        {/* Branding reducido para mobile */}
        <div className="lg:hidden mt-6">
          <h2 className="text-xl text-gray-700 italic font-light">migestion</h2>
        </div>
      </div>
    </div>
    
  );

  
}
export default Login;