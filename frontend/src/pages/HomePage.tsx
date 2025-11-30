// frontend/src/pages/Home.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard'; 
// Importamos las funciones y tipos reales de la API
import { fetchCategories, fetchProducts, type Product, type Category } from '../services/api';
import { useCart } from '../context/CartContext';

const HomePage: React.FC = () => {
    // --- ESTADOS PARA DATOS REALES DE LA API ---
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { addItemToCart } = useCart();

    // ----------------------------------------------------
    // LÓGICA DE CARGA DE DATOS AL MONTAR EL COMPONENTE
    // ----------------------------------------------------
    useEffect(() => {
        const loadHomePageData = async () => {
            setLoading(true);
            setError(null);
            try {
                // 1. OBTENER PRODUCTOS DESTACADOS
                // Usamos el filtro 'ordering=-popularidad' que configuraste en ProductoViewSet
                const productData = await fetchProducts({ ordering: '-popularidad', page: 1 });
                // Limitamos a los primeros 4 productos para la página de inicio
                setFeaturedProducts(productData.results.slice(0, 4)); 

                // 2. OBTENER CATEGORÍAS
                const categoryData = await fetchCategories();
                // Usamos las primeras 4 categorías
                setCategories(categoryData.slice(0, 4));

            } catch (err) {
                console.error("Error loading home page data:", err);
                setError("No se pudieron cargar los datos destacados.");
            } finally {
                setLoading(false);
            }
        };

        loadHomePageData();
    }, []); // Se ejecuta solo al montar el componente


    const handleAddToCart = async (productId: number) => {
        try {
            const success = await addItemToCart(productId, 1); 
            if (success) {
                // Notificación simple
            }
        } catch (error) {
            alert('Error al añadir producto al carrito. Verifica el stock.');
        }
    };
    
    // Si hay error o está cargando, mostramos un mensaje.
    if (error) return <div className="max-w-7xl mx-auto py-12 text-center text-xl text-red-600">Error: {error}</div>;


    return (
        <div className="bg-gray-100 min-h-screen">
            
            {/* Contenedor principal limitado */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                
                {/* 1. SECCIÓN DE BANNER / HÉROE (Mantenemos tu diseño) */}
                <header className="bg-gray-900 rounded-3xl shadow-2xl p-10 md:p-20 text-white flex flex-col md:flex-row items-center justify-between mb-12"
                    style={{ 
                        backgroundImage: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(/assets/placeholder-banner.jpg)', // Ruta de imagen mejorada con assets
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className="md:w-1/2 text-center md:text-left backdrop-blur-sm bg-black bg-opacity-30 p-6 rounded-xl">
                        <h1 className="text-5xl md:text-6xl font-extrabold mb-4 leading-tight text-yellow-400">
                            Encuentra tu Sonido Perfecto.
                        </h1>
                        <p className="text-xl mb-6 text-gray-200">
                            La mejor selección de instrumentos y equipos de estudio, con descuentos de hasta el 30%.
                        </p>
                        <Link to="/productos" className="inline-block bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-8 rounded-full transition duration-300 shadow-lg transform hover:scale-105">
                            Comprar Ahora →
                        </Link>
                    </div>
                </header>

                {/* 2. SECCIÓN DE CATEGORÍAS PRINCIPALES (Grid) */}
                <section className="mb-12">
                    <h2 className="text-3xl font-bold text-gray-900 mb-6 border-b pb-2">
                        Explorar por Categoría
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {loading ? (
                            <p className="col-span-4 text-center text-gray-500">Cargando categorías...</p>
                        ) : (
                            categories.map(category => (
                                <Link 
                                    key={category.slug} 
                                    to={`/productos?categoria__slug=${category.slug}`} // Usamos SLUG para filtrar
                                    className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 text-center border-t-4 border-yellow-500 transform hover:-translate-y-1"
                                >
                                    <p className="text-2xl font-semibold text-gray-800">{category.nombre}</p>
                                    <p className="text-sm text-gray-500 mt-1">Ver {category.nombre.toLowerCase()}</p>
                                </Link>
                            ))
                        )}
                    </div>
                </section>

                {/* 3. SECCIÓN DE PRODUCTOS DESTACADOS (Cuadrícula de ProductCard) */}
                <section>
                    <h2 className="text-3xl font-bold text-gray-900 mb-6 border-b pb-2">
                        Productos Destacados
                    </h2>
                    
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {/* Esqueletos de carga */}
                            <div className="bg-white p-4 rounded-lg shadow animate-pulse h-80"></div>
                            <div className="bg-white p-4 rounded-lg shadow animate-pulse h-80"></div>
                            <div className="bg-white p-4 rounded-lg shadow animate-pulse h-80"></div>
                            <div className="bg-white p-4 rounded-lg shadow animate-pulse h-80"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {featuredProducts.map(product => (
                                <ProductCard 
                                    key={product.id} 
                                    product={product} 
                                    onAddToCart={() => handleAddToCart(product.id)}
                                />
                            ))}
                        </div>
                    )}
                </section>
                
                {/* 4. CTA de Newsletter/Soporte (Mantenemos tu diseño) */}
                <section className="mt-12 bg-gray-800 text-white p-10 rounded-xl shadow-2xl text-center">
                    <h3 className="text-3xl font-bold mb-3">¿Necesitas ayuda para elegir?</h3>
                    <p className="mb-4 text-lg">Nuestro equipo de expertos está listo para asesorarte.</p>
                    <Link to="/support" className="inline-block bg-green-500 hover:bg-green-600 font-bold py-3 px-8 rounded-full transition duration-300 shadow-lg">
                        Contactar a Soporte
                    </Link>
                </section>

            </div>
        </div>
    );
};

export default HomePage;