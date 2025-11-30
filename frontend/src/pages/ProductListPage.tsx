import React, { useState, useEffect, useCallback } from 'react';
import { fetchCategories, fetchProducts } from '../services/api'; 
import type { Product, Category } from '../services/api'; 
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

// Definición simple de la estructura de notificaciones
interface Notification {
    message: string;
    type: 'success' | 'error';
}

const ProductListPage: React.FC = () => {
    const { addItemToCart } = useCart();
    
    // --- ESTADOS DE DATA ---
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    
    // --- ESTADOS DE FILTRO (COINCIDEN CON EL BACKEND) ---
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategorySlug, setSelectedCategorySlug] = useState('');
    const [orderBy, setOrderBy] = useState('-popularidad');
    
    // --- ESTADO UI ---
    const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false); 
    const [notification, setNotification] = useState<Notification | null>(null); // Estado para notificaciones
    
    // Función para mostrar la notificación temporalmente (reemplaza alert())
    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        // Ocultar la notificación después de 3 segundos
        setTimeout(() => {
            setNotification(null);
        }, 3000);
    };

    // Lógica para obtener productos (incluye filtros y búsqueda)
    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Pasamos todos los parámetros al servicio API
            const data = await fetchProducts({
                search: searchTerm,
                categoria__slug: selectedCategorySlug,
                ordering: orderBy,
            });
            setProducts(data);
        } catch (err) {
            setError("Error al cargar productos. Intenta recargar la página.");
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [searchTerm, selectedCategorySlug, orderBy]); 

    // Cargar categorías al inicio
    useEffect(() => {
        const loadCategories = async () => {
            try {
                const data = await fetchCategories();
                setCategories(data);
            } catch (e) {
                console.error("No se pudieron cargar las categorías.");
            }
        };
        loadCategories();
    }, []);

    // Cargar productos al cambiar cualquier filtro/búsqueda (con Debounce para 'searchTerm')
    useEffect(() => {
        // Usamos debounce para la barra de búsqueda en tiempo real
        const handler = setTimeout(() => {
            loadProducts();
        }, 300); // Espera 300ms después de que el usuario deja de escribir

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm, selectedCategorySlug, orderBy, loadProducts]);


    const handleAddToCart = async (productId: number) => {
        setNotification(null); // Limpiar notificaciones previas
        try {
            const success = await addItemToCart(productId, 1); 
            if (success) {
                showNotification('¡Producto añadido al carrito!', 'success');
            }
        } catch (error) {
            console.error("Error al añadir producto al carrito:", error);
            showNotification('Error al añadir producto al carrito. Verifica el stock.', 'error');
        }
    };
    
    // --- Componente de Barra de Filtros Reutilizable (FilterSidebar) ---
    const FilterSidebar = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
                Filtros y Orden
            </h2>
            
            {/* Requisito: Ordenamiento por Popularidad/Precio/Nombre */}
            <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">Ordenar por</h3>
                <select
                    value={orderBy}
                    onChange={(e) => setOrderBy(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg w-full focus:ring-yellow-500 focus:border-yellow-500"
                >
                    <option value="-popularidad">🏆 Más Populares</option>
                    <option value="precio">💵 Precio: Menor a Mayor</option>
                    <option value="-precio">💰 Precio: Mayor a Menor</option>
                    <option value="nombre">A-Z (Nombre)</option>
                </select>
            </div>
            
            {/* Requisito: Filtro de Categorías */}
            <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">Categorías</h3>
                <ul className="space-y-1">
                    <li 
                        className={`cursor-pointer p-2 rounded transition ${!selectedCategorySlug ? 'bg-yellow-100 text-yellow-800 font-bold' : 'hover:bg-gray-50'}`}
                        onClick={() => setSelectedCategorySlug('')}
                    >
                        Todas
                    </li>
                    {categories.map(category => (
                        <li 
                            key={category.slug}
                            className={`cursor-pointer p-2 rounded transition ${selectedCategorySlug === category.slug ? 'bg-yellow-100 text-yellow-800 font-bold' : 'hover:bg-gray-50'}`}
                            onClick={() => {
                                setSelectedCategorySlug(category.slug);
                                setIsFilterMenuOpen(false); // Cerrar en móvil
                            }}
                        >
                            {category.nombre}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );


    if (error) return <div className="max-w-7xl mx-auto py-12 text-center text-xl text-red-600">{error}</div>;

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            
            {/* Componente de Notificación Flotante/Toast */}
            {notification && (
                <div 
                    className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-xl text-white transition-opacity duration-500 ${
                        notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                    }`}
                >
                    {notification.message}
                </div>
            )}

            <h1 className="text-4xl font-extrabold text-gray-900 mb-6 border-b pb-2">
                Catálogo de Instrumentos
            </h1>

            {/* BARRA DE ACCIÓN: BÚSQUEDA Y BOTÓN DE FILTROS MÓVIL */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                
                {/* Requisito: Barra de Búsqueda en tiempo real */}
                <div className="w-full md:w-1/2">
                    <input
                        type="search"
                        placeholder="Busca instrumentos, equipo, o accesorios..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="p-3 border border-gray-300 rounded-lg w-full focus:ring-yellow-500 focus:border-yellow-500 transition shadow-sm"
                    />
                </div>

                {/* Info / Botón de Filtros Móvil */}
                <div className="flex justify-between w-full md:w-auto">
                    <p className="text-sm text-gray-600 font-medium md:hidden self-center">
                        {loading ? 'Cargando...' : `${products.length} productos`}
                    </p>
                    <button
                        onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
                        className="md:hidden flex items-center space-x-2 bg-yellow-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-yellow-600 transition shadow-md"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L16 12l-4 4-4-4L3.293 6.707A1 1 0 013 6V4zM16 16v3a1 1 0 01-1 1H9a1 1 0 01-1-1v-3"></path></svg>
                        <span>Filtros {isFilterMenuOpen ? '▲' : '▼'}</span>
                    </button>
                </div>
            </div>
            
            {/* MENÚ DE FILTROS MÓVIL (DESPLEGABLE) */}
            {isFilterMenuOpen && (
                <div className="md:hidden bg-gray-50 p-6 rounded-xl shadow-inner mb-6">
                    <FilterSidebar />
                </div>
            )}

            {/* Layout de 2 Columnas: Filtros (Escritorio) y Productos */}
            <div className="flex flex-col md:flex-row gap-8">
                
                {/* Columna 1: Filtros Lateral (ESCRITORIO) */}
                <aside className="md:w-64 bg-gray-50 p-6 rounded-xl shadow-lg h-min sticky top-20 hidden md:block">
                    <FilterSidebar />
                </aside>
                
                {/* Columna 2: Cuadrícula de Productos */}
                <section className="flex-grow">
                    
                    {loading ? (
                        <div className="text-center text-gray-600 text-xl mt-10">Cargando productos...</div>
                    ) : products.length === 0 ? (
                        <p className="text-center text-gray-600 text-xl mt-10">
                            No se encontraron productos que coincidan con los criterios.
                        </p>
                    ) : (
                        // Cuadrícula Responsive: 1 columna (móvil), 2 (sm), 3 (lg), 4 (xl)
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {products.map(product => (
                                <ProductCard 
                                    key={product.id} 
                                    product={product} 
                                    onAddToCart={() => handleAddToCart(product.id)} 
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default ProductListPage;