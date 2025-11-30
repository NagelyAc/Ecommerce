// frontend/src/components/Layout.tsx
import React from 'react';
import Navbar from './Navbar';
// Opcional: crea un Footer.tsx si lo deseas, por ahora lo dejamos simple.

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-gray-100">
            <Navbar />
            
            <main className="flex-grow">
                {children}
            </main>

            {/* Footer simple (puedes crear un componente Footer más elaborado) */}
            <footer className="bg-gray-800 text-white py-4 mt-10">
                <div className="max-w-7xl mx-auto text-center text-sm">
                    © {new Date().getFullYear()} Clave y Compás E-commerce. Todos los derechos reservados.
                </div>
            </footer>
        </div>
    );
};

export default Layout;