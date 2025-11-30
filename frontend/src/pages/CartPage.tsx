// frontend/src/pages/CartPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext'; 
// Importamos el tipo CartItem si no está en CartContext
// import { type CartItem } from '../context/CartContext'; 

const CartPage: React.FC = () => {
    const { 
        cartItems, 
        cartTotal, 
        cartCount,
        removeItemFromCart, 
        updateItemQuantity 
    } = useCart();

    const SHIPPING_COST = 15.00; // Define un costo de envío fijo
    const TAX_RATE = 0.16;       // 16% de IVA (ejemplo)

    const subtotal = cartTotal;
    const taxes = subtotal * TAX_RATE;
    const finalTotal = subtotal + SHIPPING_COST + taxes;

    // --- MANEJADORES DE CANTIDAD ---

    const handleQuantityChange = (productId: number, newQuantity: number) => {
        if (newQuantity <= 0) {
            removeItemFromCart(productId);
        } else {
            updateItemQuantity(productId, newQuantity);
        }
    };

    // --- RENDERIZADO ---

    if (cartCount === 0) {
        return (
            <div className="max-w-4xl mx-auto py-12 text-center bg-white shadow-xl rounded-xl mt-10 p-10">
                <h1 className="text-3xl font-bold text-gray-800 mb-4">Tu carrito está vacío 😔</h1>
                <p className="text-gray-600 mb-6">Parece que aún no has añadido ningún instrumento a tu pedido.</p>
                <Link to="/productos" className="inline-block bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-8 rounded-lg transition duration-300 shadow-md">
                    Empezar a Comprar
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-8 border-b pb-2">
                🛒 Tu Carrito de Compras ({cartCount} {cartCount === 1 ? 'ítem' : 'ítems'})
            </h1>

            {/* Layout de 2 Columnas: Lista de Ítems y Resumen del Pedido */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Columna 1: Lista de Ítems (Ocupa 2/3) */}
                <section className="lg:col-span-2 space-y-4">
                    {cartItems.map(item => (
                        <div key={item.product.id} className="flex items-center bg-white p-4 rounded-xl shadow-md transition hover:shadow-lg border border-gray-100">
                            
                            {/* Imagen */}
                            <img 
                                src={item.product.imagenes[0]?.imagen || 'placeholder.jpg'} 
                                alt={item.product.nombre} 
                                className="w-20 h-20 object-cover rounded-lg mr-4 border"
                            />

                            {/* Nombre y Precio */}
                            <div className="flex-grow">
                                <Link 
                                    to={`/productos/${item.product.id}`} 
                                    className="text-lg font-semibold text-gray-800 hover:text-yellow-600 transition"
                                >
                                    {item.product.nombre}
                                </Link>
                                <p className="text-sm text-gray-500">
                                    Precio Unitario: ${parseFloat(item.product.precio_actual as string).toFixed(2)}
                                </p>
                            </div>

                            {/* Control de Cantidad */}
                            <div className="flex items-center mx-4">
                                <button
                                    onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                                    className="px-3 py-1 bg-gray-200 text-gray-800 rounded-l-md hover:bg-gray-300 transition text-lg"
                                >
                                    -
                                </button>
                                <input
                                    type="text"
                                    readOnly
                                    value={item.quantity}
                                    className="w-12 text-center border-t border-b border-gray-200 py-1 font-medium"
                                />
                                <button
                                    onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                                    className="px-3 py-1 bg-gray-200 text-gray-800 rounded-r-md hover:bg-gray-300 transition text-lg"
                                >
                                    +
                                </button>
                            </div>

                            {/* Subtotal por Item */}
                            <div className="w-24 text-right">
                                <p className="text-lg font-bold text-green-600">
                                    ${(parseFloat(item.product.precio_actual as string) * item.quantity).toFixed(2)}
                                </p>
                            </div>

                            {/* Botón de Eliminar */}
                            <button
                                onClick={() => removeItemFromCart(item.product.id)}
                                className="ml-4 text-red-500 hover:text-red-700 transition"
                                title="Eliminar ítem"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                        </div>
                    ))}
                    <div className="mt-4 text-right">
                        <Link to="/productos" className="text-sm text-yellow-600 hover:text-yellow-700 font-medium transition">
                            ← Continuar Comprando
                        </Link>
                    </div>
                </section>

                {/* Columna 2: Resumen del Pedido (Ocupa 1/3) */}
                <aside className="lg:col-span-1 bg-white p-6 rounded-xl shadow-2xl h-min border border-yellow-200 sticky top-20">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
                        Resumen del Pedido
                    </h2>
                    
                    <div className="space-y-3 text-gray-700">
                        <div className="flex justify-between">
                            <span>Subtotal ({cartCount} {cartCount === 1 ? 'ítem' : 'ítems'}):</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Costo de Envío:</span>
                            <span>${SHIPPING_COST.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-b pb-3">
                            <span>IVA ({TAX_RATE * 100}%):</span>
                            <span>${taxes.toFixed(2)}</span>
                        </div>
                        
                        <div className="flex justify-between text-2xl font-extrabold text-gray-900 pt-2">
                            <span>Total Estimado:</span>
                            <span>${finalTotal.toFixed(2)}</span>
                        </div>
                    </div>

                    <p className="text-xs text-gray-500 mt-4">
                        Los impuestos y costos de envío finales se calcularán en el *Checkout*.
                    </p>

                    <Link 
                        to="/checkout" 
                        className="w-full mt-6 block text-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition duration-300 shadow-lg"
                    >
                        Proceder al Pago
                    </Link>
                </aside>
            </div>
        </div>
    );
};

export default CartPage;