import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// Importamos la función de login real desde la capa de servicios
import { loginUser } from '../services/api'; 
// Asumimos la existencia de un contexto de autenticación para actualizar el estado global
// import { useAuth } from '../context/AuthContext'; // Descomentar cuando el contexto esté listo

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    // const { login } = useAuth(); // Descomentar cuando el contexto esté listo

    // Usaremos 'email' en el frontend, que se mapeará como 'username' en el backend JWT
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        
        if (!email || !password) {
            setError('Por favor, ingresa tu correo y contraseña.');
            return;
        }

        setLoading(true);
        try {
            // --- LLAMADA REAL A LA API ---
            // loginUser maneja la llamada POST al endpoint /api/token/ y guarda el JWT en localStorage.
            const success = await loginUser(email, password); 
            
            if (success) {
                // 1. Actualizar el estado global de Auth (ej. en el AuthContext)
                // login(); // Llamada al método de login del contexto si existe
                
                // 2. Mostrar mensaje de éxito
                setSuccessMessage('¡Inicio de sesión exitoso! Redirigiendo a tu perfil...');
                
                // 3. Navegar después de un breve retraso
                setTimeout(() => {
                    navigate('/perfil', { replace: true });
                }, 1500);
                
            } else {
                // loginUser devuelve false si el servidor responde con 401/400 o hay error de red.
                setError('Credenciales incorrectas o error de conexión. Intenta de nuevo.');
            }
        } catch (err) {
            console.error("Login attempt failed:", err);
            setError('Ocurrió un error inesperado. Intenta más tarde.');
        } finally {
            // Solo detenemos el loading si no hubo éxito (si hay éxito, la navegación lo manejará)
            if (!successMessage) {
                 setLoading(false);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl w-full bg-white shadow-2xl rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
                
                {/* Columna de Branding / Visual */}
                <div className="hidden lg:flex flex-col justify-center items-center p-12 bg-yellow-600 text-white">
                    <svg className="w-24 h-24 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3v-3a3 3 0 013-3h7"></path></svg>
                    <h2 className="text-3xl font-bold mb-4">¡Bienvenido de nuevo!</h2>
                    <p className="text-center text-sm opacity-90">
                        Inicia sesión para acceder a tu historial de pedidos, lista de deseos y ofertas exclusivas.
                    </p>
                </div>

                {/* Columna de Formulario */}
                <div className="p-10 sm:p-12">
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-6">
                        Iniciar Sesión 🔐
                    </h1>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        
                        {/* Campo de Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Correo Electrónico
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-yellow-600 focus:border-yellow-600"
                            />
                        </div>

                        {/* Campo de Contraseña */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Contraseña
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-yellow-600 focus:border-yellow-600"
                            />
                        </div>
                        
                        {/* Mensaje de Error */}
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative transition-opacity duration-500" role="alert">
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}

                        {/* Mensaje de Éxito */}
                        {successMessage && (
                            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg relative transition-opacity duration-500" role="alert">
                                <span className="block sm:inline">{successMessage}</span>
                            </div>
                        )}

                        {/* Botón de Submit */}
                        <div>
                            <button
                                type="submit"
                                disabled={loading || !!successMessage}
                                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-lg font-medium text-white transition duration-300 transform hover:scale-[1.01] ${
                                    loading || !!successMessage
                                        ? 'bg-gray-400 cursor-not-allowed' 
                                        : 'bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-600'
                                }`}
                            >
                                {loading ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                ) : (
                                    'Iniciar Sesión'
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Enlace de Registro */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            ¿Aún no tienes una cuenta?{' '}
                            <Link to="/registro" className="font-medium text-yellow-600 hover:text-yellow-500">
                                Regístrate aquí
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;