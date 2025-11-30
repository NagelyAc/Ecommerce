// frontend/src/components/Navbar.tsx
import React, { useState } from 'react'; // <-- IMPORTANTE: Importamos useState
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import { useCart } from '../context/CartContext'; 

const Navbar: React.FC = () => {
    const { isLoggedIn, logout } = useAuth();
    const { cartCount } = useCart(); 
    // Estado para manejar si el menú móvil está abierto o cerrado
    const [isMenuOpen, setIsMenuOpen] = useState(false); 

    const handleLogout = () => {
        logout();
        setIsMenuOpen(false); // Cierra el menú al hacer clic
    };
    
    // Función de enlace que cierra el menú al hacer clic
    const handleLinkClick = () => {
        setIsMenuOpen(false);
    };

    return (
        <nav className="bg-gray-900 shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo/Marca */}
                    <div className="flex items-center">
                        <Link to="/" className="text-white text-2xl font-bold tracking-wider hover:text-yellow-400 transition" onClick={handleLinkClick}>
                            <span role="img" aria-label="clave">🎵 Clave y Compás E-commerce 🥁</span>
                        </Link>
                    </div>

                    {/* Centro: Buscador (Oculto en móvil, visible desde MD) */}
                    <div className="hidden md:block flex-grow mx-10">
                        <input
                            type="text"
                            placeholder="Busca instrumentos, equipos..."
                            className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                    </div>

                    {/* Derecha: Íconos y Auth (Visible en Escritorio) */}
                    <div className="hidden md:flex items-center space-x-4">
                        {/* Ícono de Carrito (Visible en todas las pantallas, lo movemos aquí para agrupar) */}
                        <Link to="/cart" className="relative text-white hover:text-yellow-400 transition p-2" onClick={handleLinkClick}>
                            <svg className="w-6 h-6" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                                <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                            </svg>
                            {cartCount > 0 && (
                                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                        
                        {/* Botones de Autenticación */}
                        {isLoggedIn ? (
                            <button
                                onClick={handleLogout}
                                className="text-sm font-medium text-white bg-red-600 px-3 py-1.5 rounded-lg hover:bg-red-700 transition"
                            >
                                Cerrar Sesión
                            </button>
                        ) : (
                            <Link
                                to="/login"
                                className="text-sm font-medium text-white bg-yellow-600 px-3 py-1.5 rounded-lg hover:bg-yellow-700 transition"
                                onClick={handleLinkClick}
                            >
                                Iniciar Sesión
                            </Link>
                        )}
                    </div>

                    {/* Botón de Hamburguesa y Carrito (Visible solo en móvil) */}
                    <div className="md:hidden flex items-center space-x-4">
                         {/* Ícono de Carrito (duplicado para móvil, ya que el otro está en el hidden md:flex) */}
                        <Link to="/cart" className="relative text-white hover:text-yellow-400 transition p-2" onClick={handleLinkClick}>
                            <svg className="w-6 h-6" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                                <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                            </svg>
                            {cartCount > 0 && (
                                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                        
                        {/* Botón de Hamburguesa */}
                        <button 
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                        >
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {isMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Menú Móvil Desplegable (Visible solo si isMenuOpen es true) */}
            <div className={`${isMenuOpen ? 'block' : 'hidden'} md:hidden`}>
                <div className="px-2 pt-2 pb-3 space-y-2 sm:px-3">
                    
                    {/* Enlace a Productos */}
                    <Link
                        to="/productos"
                        className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-gray-700"
                        onClick={handleLinkClick}
                    >
                        Catálogo
                    </Link>

                    {/* Buscador Móvil */}
                    <input
                        type="text"
                        placeholder="Buscar instrumentos..."
                        className="w-full mt-2 px-3 py-2 rounded-md bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />

                    {/* Botones de Autenticación */}
                    {isLoggedIn ? (
                        <button
                            onClick={handleLogout}
                            className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white bg-red-600 hover:bg-red-700"
                        >
                            Cerrar Sesión
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white bg-yellow-600 hover:bg-yellow-700"
                            onClick={handleLinkClick}
                        >
                            Iniciar Sesión
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;