// frontend/src/services/api.ts
import axios, { AxiosRequestConfig } from 'axios';

// Define la URL base de tu API de Django
// NOTA: Si usas Docker o diferentes puertos, ajusta 'localhost'
export const API_BASE_URL = 'http://localhost:8000/api/v1'; 

// --- Tipos de Datos (Interfaces) ---

export interface Imagen {
    imagen: string;
    alt: string;
}

export interface Product {
    id: number;
    nombre: string;
    descripcion: string;
    precio: number; 
    precio_oferta: number | null; 
    precio_actual: number; // El precio final a mostrar/usar
    stock: number;
    categoria: number; // ID de la categoría
    categoria_nombre: string;
    imagenes: Imagen[];
}

export interface Category {
    id: number;
    nombre: string;
    slug: string; // Usaremos el slug para filtrar en el backend
}

export interface CartItem {
    id: number;
    producto: Product; // El objeto completo del producto
    cantidad: number;
    precio_unitario: number;
}

export interface Cart {
    id: number;
    items: CartItem[];
    subtotal: number;
    total: number;
    cupon_aplicado?: { codigo: string, descuento: number } | null;
}

// Interfaz para la respuesta paginada de Django DRF
export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

// --- Instancia de Axios ---
export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ----------------------------------------------------------------------
// 🚨 INTERCEPTOR PARA AÑADIR EL TOKEN JWT 🚨
// ----------------------------------------------------------------------
api.interceptors.request.use((config: AxiosRequestConfig) => {
    // Obtenemos el token de acceso (access token) desde el almacenamiento local
    const token = localStorage.getItem('access_token');
    
    if (token) {
        // Añadimos el encabezado de autorización
        config.headers!.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});


// ----------------------------------------------------------------------
// 🌐 FUNCIONES DE FETCHING Y MANEJO DE QUERIES
// ----------------------------------------------------------------------

/**
 * Obtiene la lista de productos con soporte para búsqueda, filtros y ordenamiento.
 * Coincide con los parámetros de ProductoViewSet.
 */
export const fetchProducts = async (params: { 
    search?: string; 
    categoria__slug?: string; 
    ordering?: string; 
    page?: number; 
}): Promise<PaginatedResponse<Product>> => {
    try {
        const response = await api.get('/productos/', { params });
        // Devuelve la respuesta paginada completa
        return response.data;
    } catch (error) {
        console.error("Error fetching products:", error);
        // Devuelve una respuesta vacía en caso de error
        return { count: 0, next: null, previous: null, results: [] };
    }
};

/**
 * Obtiene la lista simple de categorías.
 */
export const fetchCategories = async (): Promise<Category[]> => {
    try {
        // Asumimos que /categorias/ no está paginado
        const response = await api.get('/categorias/');
        return response.data;
    } catch (error) {
        console.error("Error fetching categories:", error);
        return [];
    }
};

// ----------------------------------------------------------------------
// 🛒 FUNCIONES DE CARRITO
// ----------------------------------------------------------------------

/**
 * Obtiene el carrito del usuario/sesión actual.
 */
export const fetchCart = async (): Promise<Cart | null> => {
    try {
        // El backend maneja get_or_create_cart() en la vista CartViewSet.retrieve
        const response = await api.get('/carrito/');
        return response.data;
    } catch (error) {
        console.error("Error fetching cart:", error);
        return null;
    }
}

/**
 * Añade un producto al carrito (o actualiza la cantidad si existe).
 */
export const addItemToCart = async (productId: number, cantidad: number): Promise<CartItem | null> => {
    try {
        // POST a /carrito/items/
        const response = await api.post('/carrito/items/', {
            producto_id: productId,
            cantidad: cantidad,
        });
        return response.data;
    } catch (error: any) {
        // El error de stock (400) viene del serializador
        if (error.response && error.response.status === 400 && error.response.data.cantidad) {
             throw new Error(error.response.data.cantidad[0]);
        }
        console.error("Error adding item to cart:", error);
        throw new Error("No se pudo añadir el producto al carrito.");
    }
}

// ----------------------------------------------------------------------
// 🔒 FUNCIONES DE AUTENTICACIÓN
// ----------------------------------------------------------------------

// Interfaz para la respuesta del login (TokenObtainPairView)
export interface TokenResponse {
    refresh: string;
    access: string;
}

/**
 * Realiza el login y almacena los tokens JWT.
 */
export const loginUser = async (username: string, password: string): Promise<boolean> => {
    try {
        // Usa la ruta de JWT que debe ser configurada en tu config/urls.py
        const response = await axios.post<TokenResponse>('http://localhost:8000/api/token/', { 
            username, 
            password 
        });

        // Almacena los tokens para uso posterior por el interceptor
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        return true;
    } catch (error) {
        console.error("Login failed:", error);
        return false;
    }
};

// ... Otras funciones como registerUser, checkout, applyCoupon, etc.
// seguirían la misma estructura, usando `api.post` o `api.put`.

export default api;