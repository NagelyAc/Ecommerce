import React, { useState } from 'react';
import { UserPlus, Mail, Lock, CheckCircle, ArrowRight, X } from 'lucide-react';

// Componente para el mensaje de éxito (reemplazando alert)
const SuccessModal = ({ name, onClose }) => (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-sm w-full transform transition-all duration-300 scale-100">
            <div className="flex justify-between items-start mb-4">
                <CheckCircle className="w-8 h-8 text-green-500 mr-3" />
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
                    <X className="w-5 h-5" />
                </button>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                ¡Registro Exitoso!
            </h3>
            <p className="text-gray-600 mb-6">
                Bienvenido/a, <span className="font-semibold">{name}</span>. Tu cuenta ha sido creada.
            </p>
            <p className="text-sm text-gray-500 mb-6">
                (Simulación de redirección: en una aplicación real, serías enviado a la página de inicio de sesión o al dashboard.)
            </p>
            <button
                onClick={onClose} // Cierra el modal y simula la navegación
                className="w-full py-3 px-4 bg-yellow-600 hover:bg-yellow-700 text-white font-medium rounded-lg shadow-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
                Ir a Iniciar Sesión <ArrowRight className="inline w-4 h-4 ml-1" />
            </button>
        </div>
    </div>
);

const RegisterPage = () => {
    // Simulamos la navegación con un estado de éxito
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!name || !email || !password || !confirmPassword) {
            setError('Todos los campos son obligatorios.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }

        setLoading(true);
        
        // --- SIMULACIÓN DE LLAMADA A API ---
        try {
            console.log('Intentando registrar usuario:', email);
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simular latencia
            
            // Simulación: Registro exitoso -> Mostrar modal
            setShowSuccess(true);

            // Resetear el formulario después del éxito (opcional)
            // setName('');
            // setEmail('');
            // setPassword('');
            // setConfirmPassword('');

        } catch (err) {
            setError('Error al registrar usuario. Intenta más tarde.');
        } finally {
            setLoading(false);
        }
    };

    const handleCloseSuccess = () => {
        setShowSuccess(false);
        // Simular navegación limpiando el formulario
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
    };

    const InputField = ({ id, label, type, value, onChange, icon: Icon, autoComplete }) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
                {label}
            </label>
            <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Icon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    id={id}
                    name={id}
                    type={type}
                    autoComplete={autoComplete}
                    required
                    value={value}
                    onChange={onChange}
                    className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 transition duration-150"
                />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-inter">
            {showSuccess && <SuccessModal name={name} onClose={handleCloseSuccess} />}
            
            <div className="max-w-4xl w-full bg-white shadow-2xl rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
                
                {/* Columna de Formulario */}
                <div className="p-8 sm:p-12 lg:p-14">
                    <div className="mb-8">
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
                            Crear Cuenta
                        </h1>
                        <p className="text-gray-500">
                            Únete a nuestra comunidad para acceder a todas las funciones.
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        
                        <InputField
                            id="name"
                            label="Nombre Completo"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            icon={UserPlus}
                            autoComplete="name"
                        />

                        <InputField
                            id="email"
                            label="Correo Electrónico"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            icon={Mail}
                            autoComplete="email"
                        />

                        <InputField
                            id="password"
                            label="Contraseña (mín. 6 caracteres)"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            icon={Lock}
                            autoComplete="new-password"
                        />
                        
                        <InputField
                            id="confirmPassword"
                            label="Confirmar Contraseña"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            icon={Lock}
                            autoComplete="new-password"
                        />
                        
                        {/* Mensaje de Error */}
                        {error && (
                            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded-xl transition duration-300 shadow-sm" role="alert">
                                <span className="font-medium text-sm block">{error}</span>
                            </div>
                        )}

                        {/* Botón de Submit */}
                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full flex justify-center items-center py-3 px-4 rounded-xl text-lg font-semibold text-white transition duration-300 shadow-lg ${
                                    loading 
                                        ? 'bg-yellow-400 cursor-not-allowed' 
                                        : 'bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-4 focus:ring-yellow-300'
                                }`}
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Registrando...
                                    </>
                                ) : 'Crear Cuenta'}
                            </button>
                        </div>
                    </form>

                    {/* Enlace de Login (Simulado) */}
                    <div className="mt-8 text-center border-t pt-6">
                        <p className="text-sm text-gray-600">
                            ¿Ya tienes una cuenta?{' '}
                            {/* Reemplazamos <Link> por un botón que simula la navegación */}
                            <button onClick={handleCloseSuccess} className="font-bold text-yellow-600 hover:text-yellow-700 transition duration-150 focus:outline-none">
                                Inicia Sesión
                            </button>
                        </p>
                    </div>
                </div>
                
                {/* Columna de Branding / Visual */}
                <div className="hidden lg:flex flex-col justify-center items-center p-12 bg-yellow-600 text-white rounded-r-2xl shadow-inner relative">
                    {/* Fondo con ondas suaves */}
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-700 to-yellow-500 opacity-90 rounded-r-2xl"></div>
                    
                    <div className="relative z-10 text-center">
                        <UserPlus className="w-20 h-20 mb-6 text-yellow-100" />
                        <h2 className="text-4xl font-extrabold mb-4 leading-snug">
                            Crea tu perfil en segundos
                        </h2>
                        <p className="text-base opacity-90 max-w-xs mx-auto">
                            Regístrate para guardar tus preferencias, recibir novedades y acceder a contenido exclusivo. ¡Es rápido y fácil!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function App() {
    return <RegisterPage />;
}