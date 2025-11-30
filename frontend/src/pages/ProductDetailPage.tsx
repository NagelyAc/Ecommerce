import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { type Product } from '../services/api'; 
import { useCart } from '../context/CartContext';

// Definición simple de la estructura de notificaciones
interface Notification {
    message: string;
    type: 'success' | 'error';
}

const ProductDetailPage: React.FC = () => {
    // Obtenemos el ID del producto de la URL
    const { id } = useParams<{ id: string }>(); 
    
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [notification, setNotification] = useState<Notification | null>(null); // Nuevo estado para notificaciones
    
    const { addItemToCart } = useCart(); 

    // --- LÓGICA DE DATOS ---
    useEffect(() => {
        const fetchProductDetail = async () => {
            if (!id) return;
            setLoading(true);
            setError(null);
            try {
                // Asume que tu API tiene una ruta /productos/{id}/
                const response = await api.get(`/productos/${id}/`); 
                setProduct(response.data);
            } catch (err) {
                console.error("Error fetching product detail:", err);
                setError("Producto no encontrado o error de conexión.");
            } finally {
                setLoading(false);
            }
        };
        fetchProductDetail();
    }, [id]);

    // Función para mostrar la notificación temporalmente (reemplaza alert())
    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        // Ocultar la notificación después de 3 segundos
        setTimeout(() => {
            setNotification(null);
        }, 3000);
    };

    // --- MANEJADORES ---
    
    const handleAddToCart = async () => {
        if (product) {
            // Limpiar notificaciones previas
            setNotification(null); 
            
            try {
                // Llamamos a la lógica del carrito
                const success = await addItemToCart(product.id, quantity);
                
                if (success) {
                    showNotification(`¡${quantity} unidad(es) de ${product.nombre} añadidas al carrito!`, 'success');
                    setQuantity(1); // Resetear la cantidad
                } else {
                     showNotification('Error desconocido al añadir producto.', 'error');
                }
            } catch (error) {
                console.error("Error al añadir producto al carrito:", error);
                showNotification('Error al añadir producto al carrito. Intenta de nuevo.', 'error');
            }
        }
    };
    
    // --- RENDERIZADO ---

    if (loading) return <div className="max-w-7xl mx-auto py-12 text-center text-xl">Cargando detalles del producto...</div>;
    if (error || !product) return <div className="max-w-7xl mx-auto py-12 text-center text-xl text-red-600">{error}</div>;
    
    // Precios formateados
    const precioActual = parseFloat(product.precio_actual as string).toFixed(2);
    const precioOriginal = parseFloat(product.precio as string).toFixed(2);
    const isDiscounted = parseFloat(precioActual) < parseFloat(precioOriginal);

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            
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

            {/* Migas de Pan (Breadcrumbs) */}
            <nav className="text-sm text-gray-500 mb-6">
                <Link to="/" className="hover:text-yellow-600">Inicio</Link> / 
                <Link to="/productos" className="hover:text-yellow-600"> Productos</Link> / 
                <span className="font-semibold text-gray-700"> {product.nombre}</span>
            </nav>

            {/* Layout de 2 Columnas para Detalle */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-8 rounded-xl shadow-2xl">
                
                {/* Columna 1: Imágenes y Galería */}
                <div className="space-y-4">
                    {/* Imagen Principal */}
                    <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-200 shadow-md">
                        <img 
                            // Se utiliza object-contain para asegurar que toda la imagen sea visible
                            src={product.imagenes[0]?.imagen || 'placeholder.jpg'} 
                            alt={product.nombre} 
                            className="w-full h-full object-contain" 
                        />
                    </div>
                    
                    {/* Galería de Miniaturas (se muestran las primeras 4) */}
                    <div className="flex space-x-3 overflow-x-auto pb-2">
                        {product.imagenes.slice(0, 4).map((img, index) => (
                            <img 
                                key={index} 
                                src={img.imagen} 
                                alt={`Miniatura ${index + 1}`} 
                                className="w-20 h-20 object-cover rounded-md border-2 border-transparent hover:border-yellow-600 cursor-pointer transition"
                            />
                        ))}
                    </div>
                </div>

                {/* Columna 2: Información de Compra y Botones */}
                <div className="flex flex-col justify-between">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{product.nombre}</h1>
                        <p className="text-sm font-semibold text-gray-500 mb-4">Categoría: {product.categoria_nombre}</p>

                        {/* Descripción */}
                        <div className="mb-6 border-t pt-4">
                            <h2 className="text-xl font-semibold mb-2">Descripción:</h2>
                            <p className="text-gray-700 leading-relaxed text-base">{product.descripcion}</p>
                        </div>
                        
                        {/* Precios y Stock */}
                        <div className="my-6">
                            <p className="text-2xl font-bold text-gray-800">
                                <span className="text-sm font-normal text-gray-500">Precio:</span>
                            </p>
                            <div className="flex items-baseline space-x-3">
                                <span className="text-4xl font-extrabold text-green-600">
                                    ${precioActual}
                                </span>
                                {isDiscounted && (
                                    <span className="text-xl text-gray-400 line-through">
                                        ${precioOriginal}
                                    </span>
                                )}
                            </div>
                            <p className={`text-sm font-medium mt-1 ${product.stock > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {product.stock > 0 ? `En Stock: ${product.stock} unidades` : '¡Agotado temporalmente!'}
                            </p>
                        </div>
                    </div>

                    {/* Controles de Cantidad y Botón de Compra */}
                    <div className="mt-8 pt-6 border-t">
                        <div className="flex items-center space-x-4 mb-4">
                            <span className="font-medium text-gray-700">Cantidad:</span>
                            <div className="flex items-center border rounded-lg">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-l-lg transition"
                                >
                                    -
                                </button>
                                <input
                                    type="text"
                                    readOnly
                                    value={quantity}
                                    className="w-12 text-center py-2 font-semibold border-x"
                                />
                                <button
                                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                    disabled={quantity >= product.stock}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-r-lg transition disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={handleAddToCart}
                            disabled={product.stock === 0 || quantity > product.stock}
                            className={`w-full py-4 text-xl font-bold rounded-lg transition duration-300 shadow-xl ${
                                product.stock > 0
                                    ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                                    : 'bg-gray-400 text-gray-700 cursor-not-allowed'
                            }`}
                        >
                            {product.stock > 0 ? 'Añadir al Carrito' : 'Sin Stock'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;