// frontend/src/context/CartContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Product } from '../services/api'; // <--- CORRECCIÓN DE TIPOS
import api from '../services/api';

// --- Interfaces de Tipos ---

// Define la estructura para un ítem en el carrito
export interface CartItem {
    product: Product;
    quantity: number;
}

// Define la estructura del Contexto
interface CartContextType {
    cartItems: CartItem[];
    cartCount: number;
    subtotal: number;
    cartTotal: number;
    cart: any; // Placeholder for backend cart
    checkout: (data: any) => Promise<void>;
    loading: boolean;
    addItemToCart: (productId: number, quantity: number) => Promise<boolean>;
    removeItemFromCart: (productId: number) => void;
    updateItemQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;
}

// Valor predeterminado del contexto (usado al inicializar)
const CartContext = createContext<CartContextType | undefined>(undefined);

// Hook personalizado para usar el carrito
export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

// --- Proveedor del Contexto ---
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(false);

    // --- Cargar Carrito (Simulación de API) ---
    useEffect(() => {
        // En una aplicación real, esto cargaría el carrito desde el backend al inicio
        // Simulamos que el carrito está vacío al principio
        setCartItems([]);
    }, []);

    // --- Cálculos Derivados ---
    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cartItems.reduce((total, item) => 
        total + parseFloat(item.product.precio_actual) * item.quantity, 0
    );

    // --- Métodos del Carrito ---

    const addItemToCart = async (productId: number, quantity: number): Promise<boolean> => {
        setLoading(true);
        try {
            // 1. Simular la obtención de detalles del producto (si no lo tenemos ya)
            const response = await api.get(`/productos/${productId}/`);
            const product: Product = response.data;

            setCartItems(prevItems => {
                const existingItem = prevItems.find(item => item.product.id === productId);
                
                if (existingItem) {
                    // Si el producto ya existe, actualiza la cantidad
                    return prevItems.map(item =>
                        item.product.id === productId 
                            ? { ...item, quantity: item.quantity + quantity }
                            : item
                    );
                } else {
                    // Si es nuevo, añádelo
                    return [...prevItems, { product, quantity }];
                }
            });
            return true;
        } catch (error) {
            console.error("Error al añadir al carrito:", error);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const removeItemFromCart = (productId: number) => {
        setCartItems(prevItems => prevItems.filter(item => item.product.id !== productId));
    };

    const updateItemQuantity = (productId: number, quantity: number) => {
        if (quantity <= 0) {
            removeItemFromCart(productId);
            return;
        }
        setCartItems(prevItems => prevItems.map(item =>
            item.product.id === productId 
                ? { ...item, quantity: quantity }
                : item
        ));
    };
    
    const clearCart = () => {
        setCartItems([]);
    };

    const checkout = async (data: any) => {
        // Placeholder for checkout function
        console.log('Checkout data:', data);
    };

    const contextValue: CartContextType = {
        cartItems,
        cartCount,
        subtotal,
        cartTotal: subtotal,
        cart: null, // Placeholder
        checkout,
        loading,
        addItemToCart,
        removeItemFromCart,
        updateItemQuantity,
        clearCart,
    };

    return (
        <CartContext.Provider value={contextValue}>
            {children}
        </CartContext.Provider>
    );
};