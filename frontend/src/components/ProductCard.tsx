// frontend/src/components/ProductCard.tsx
import React from 'react';
import { type Product } from '../services/api'; // Usamos 'type' para importar solo el tipo
import { useNavigate } from 'react-router-dom';

// Propiedades que espera la tarjeta
interface ProductCardProps {
    product: Product;
    onAddToCart: (id: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
    const navigate = useNavigate();

    // Convertir y formatear precios. Asumimos que product.precio_actual es string | number
    const precioActual = parseFloat(product.precio_actual as string).toFixed(2);
    const precioOriginal = parseFloat(product.precio as string).toFixed(2);
    
    // Calcula el descuento para mostrar el banner
    const isDiscounted = precioActual < precioOriginal;
    const discount = isDiscounted 
        ? Math.round(((parseFloat(precioOriginal) - parseFloat(precioActual)) / parseFloat(precioOriginal)) * 100) 
        : 0;

    // Función para navegar al detalle (puedes implementarla más tarde)
    const handleViewDetail = () => {
        // Asumiendo que usarás el slug o el id para la página de detalle
        navigate(`/productos/${product.id}`); 
    };

    return (
        <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition duration-300 transform hover:-translate-y-1 overflow-hidden relative border border-gray-200">
            {/* Etiqueta de Descuento (si aplica) */}
            {isDiscounted && (
                <div className="absolute top-0 right-0 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg z-10">
                    -{discount}% OFF
                </div>
            )}
            
            {/* Imagen del Producto */}
            <div 
                className="relative h-48 cursor-pointer"
                onClick={handleViewDetail}
            >
                {/* Usamos el primer elemento de la lista de imágenes */}
                <img
                    src={product.imagenes[0]?.imagen ? `http://127.0.0.1:8000${product.imagenes[0].imagen}` : '/placeholder.jpg'} // URL completa del backend
                    alt={product.nombre}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder.jpg'; // Fallback a placeholder local
                    }}
                />
            </div>

            {/* Detalles del Producto */}
            <div className="p-4 flex flex-col justify-between h-52">
                <div>
                    {/* Título */}
                    <h3 
                        className="text-lg font-semibold text-gray-800 hover:text-yellow-600 truncate cursor-pointer mb-1"
                        onClick={handleViewDetail}
                        title={product.nombre}
                    >
                        {product.nombre}
                    </h3>
                    
                    {/* Categoría y Stock */}
                    <p className="text-xs text-gray-500 mb-2">
                        Categoría: {product.categoria_nombre} | Stock: {product.stock}
                    </p>

                    {/* Precios */}
                    <div className="flex items-baseline space-x-2 my-2">
                        <span className="text-2xl font-extrabold text-green-600">
                            ${precioActual}
                        </span>
                        {isDiscounted && (
                            <span className="text-sm text-gray-400 line-through">
                                ${precioOriginal}
                            </span>
                        )}
                    </div>
                </div>

                {/* Botón de Añadir al Carrito */}
                <button
                    onClick={() => onAddToCart(product.id)}
                    disabled={product.stock === 0}
                    className={`w-full py-2 rounded-lg font-medium transition duration-200 ${
                        product.stock > 0
                            ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                            : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    }`}
                >
                    {product.stock > 0 ? '🛒 Añadir al Carrito' : 'Sin Stock'}
                </button>
            </div>
        </div>
    );
};

export default ProductCard;