// frontend/src/pages/Checkout.tsx
import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CheckoutPage: React.FC = () => {
    const { cart, checkout, loading: cartLoading } = useCart();
    const { user, isLoggedIn } = useAuth();
    const navigate = useNavigate();
    
    // Si el usuario no está logueado, redirigir. (Aunque PrivateRoute ya lo hace)
    if (!isLoggedIn) {
        navigate('/login');
    }
    
    // Asignar valores por defecto del usuario
    const [nombre, setNombre] = useState(user?.username || ''); 
    const [correo, setCorreo] = useState(user?.email || '');
    const [direccion, setDireccion] = useState('');
    const [paymentToken, setPaymentToken] = useState('TEST_OK'); // Simulación de Pasarela de Pago
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);

        if (!cart || cart.items.length === 0) {
            setStatusMessage("El carrito está vacío. Redirigiendo a productos.");
            setTimeout(() => navigate('/productos'), 1500);
            return;
        }
        
        // Simulación de fallo de pago (para pruebas)
        if (paymentToken.toUpperCase() === 'FAIL') {
            setStatusMessage("🔴 Simulación de fallo de pago. Usa 'TEST_OK' para continuar.");
            return;
        }

        const checkoutData = {
            nombre_cliente: nombre,
            correo_cliente: correo,
            direccion_envio: direccion,
            payment_token: paymentToken, 
        };

        try {
            await checkout(checkoutData);
            setStatusMessage("✅ ¡Pedido completado con éxito! Serás redirigido a la página principal.");
            
            // Redirección después de 3 segundos
            setTimeout(() => navigate('/'), 3000); 

        } catch (error) {
            // El error detallado se maneja en el alert de CartContext
            setStatusMessage("❌ Hubo un error al procesar el pago. Por favor, revisa los datos.");
        }
    };

    if (cartLoading || !cart) return <p style={{ padding: '20px' }}>Cargando carrito...</p>;
    
    return (
        <div style={{ padding: '20px', maxWidth: '900px', margin: '50px auto' }}>
            <h2>💳 Resumen y Pago</h2>

            <div style={{ display: 'flex', gap: '40px', marginTop: '20px', flexWrap: 'wrap' }}>
                
                {/* --- 1. DETALLES DEL PEDIDO (IZQUIERDA) --- */}
                <div style={{ flex: 1.5, minWidth: '350px', border: '1px solid #ddd', padding: '20px', borderRadius: '5px', backgroundColor: '#f9f9f9' }}>
                    <h3>Tu Pedido ({cart.items.length} ítems)</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {cart.items.map((item: any) => (
                            <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px dotted #eee' }}>
                                <span>{item.producto.nombre} (x{item.cantidad})</span>
                                <span>${(item.cantidad * item.precio_unitario).toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>
                    <hr style={{ margin: '15px 0' }}/>
                    <p style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Subtotal:</span>
                        <strong>${cart.subtotal.toFixed(2)}</strong>
                    </p>
                    {cart.cupon_aplicado && (
                        <p style={{ color: 'red', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Descuento ({cart.cupon_aplicado.descuento}%):</span>
                            <span>- ${(cart.subtotal - cart.total).toFixed(2)}</span>
                        </p>
                    )}
                    <h3 style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #ccc', paddingTop: '10px' }}>
                        <span>Total a Pagar:</span>
                        <span style={{ color: '#dc3545' }}>${cart.total.toFixed(2)}</span>
                    </h3>
                </div>

                {/* --- 2. FORMULARIO DE PAGO (DERECHA) --- */}
                <div style={{ flex: 1, minWidth: '350px' }}>
                    <h3>Información de Envío y Pago</h3>
                    <form onSubmit={handleSubmit}>
                        {/* Mensajes de estado */}
                        {statusMessage && <p style={{ color: statusMessage.startsWith('✅') ? 'green' : 'red', fontWeight: 'bold' }}>{statusMessage}</p>}
                        
                        {/* Campos del Formulario */}
                        <div style={{ marginBottom: '10px' }}>
                            <label style={{ display: 'block', marginBottom: '3px' }}>Nombre Completo:</label>
                            <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} required style={{ width: '100%', padding: '10px' }}/>
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                            <label style={{ display: 'block', marginBottom: '3px' }}>Correo Electrónico:</label>
                            <input type="email" value={correo} onChange={e => setCorreo(e.target.value)} required style={{ width: '100%', padding: '10px' }}/>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '3px' }}>Dirección de Envío:</label>
                            <textarea value={direccion} onChange={e => setDireccion(e.target.value)} required rows={3} style={{ width: '100%', padding: '10px' }}/>
                        </div>
                        
                        {/* Simulación de Pasarela de Pago */}
                        <div style={{ marginBottom: '20px', border: '1px solid #ffc', padding: '10px', backgroundColor: '#fffbe6' }}>
                            <label style={{ display: 'block', marginBottom: '3px', fontWeight: 'bold' }}>Token de Pago (Simulación):</label>
                            <input type="text" value={paymentToken} onChange={e => setPaymentToken(e.target.value)} required style={{ width: '100%', padding: '10px' }}/>
                            <small>Usa "TEST_OK" para éxito o "FAIL" para simular rechazo.</small>
                        </div>

                        <button 
                            type="submit" 
                            disabled={cartLoading || cart.items.length === 0}
                            style={{ 
                                width: '100%', 
                                padding: '15px 25px', 
                                backgroundColor: cartLoading || cart.items.length === 0 ? '#ccc' : '#dc3545', 
                                color: 'white', 
                                border: 'none', 
                                cursor: cartLoading || cart.items.length === 0 ? 'not-allowed' : 'pointer', 
                                fontSize: '1.1em',
                                borderRadius: '5px'
                            }}
                        >
                            {cartLoading ? 'Procesando...' : `Pagar $${cart.total.toFixed(2)}`}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;