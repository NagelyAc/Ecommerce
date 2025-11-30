// frontend/src/context/AuthContext.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
// 🚨 CORRECCIÓN 🚨: jwt-decode se importa como DEFAULT (sin {})
import jwtDecode from 'jwt-decode'; 

// Definiciones de tipos (simplificado)
interface User {
    user_id: number;
    username: string;
    email: string;
}

interface AuthContextType {
    user: User | null;
    isLoggedIn: boolean;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
}

// Crear el Contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook personalizado para usar el contexto
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
};

// Proveedor de Contexto
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const isLoggedIn = !!user;

    // Función para obtener la información del usuario desde el token de acceso
    const getUserFromToken = (token: string): User | null => {
        try {
            // Utilizamos la importación correcta: jwtDecode
            const decoded: any = jwtDecode(token);
            
            // Asegúrate de que tu JWT payload en Django incluya estos campos (user_id y username son estándar)
            return {
                user_id: decoded.user_id,
                username: decoded.username,
                email: decoded.email || 'N/A', 
            };
        } catch (e) {
            console.error("Error al decodificar token:", e);
            return null;
        }
    };

    // Efecto para cargar el usuario al iniciar la app
    useEffect(() => {
        const accessToken = localStorage.getItem('access_token');
        if (accessToken) {
            const userData = getUserFromToken(accessToken);
            setUser(userData);
        }
    }, []);

    // 1. Función de Login
    const login = async (username: string, password: string) => {
        try {
            const response = await api.post('/token/', {
                username,
                password,
            });

            const { access, refresh } = response.data;
            
            // Guardar tokens y establecer usuario
            localStorage.setItem('access_token', access);
            localStorage.setItem('refresh_token', refresh);
            setUser(getUserFromToken(access));
            
            return true; 
        } catch (error) {
            console.error("Fallo de inicio de sesión:", error);
            // Mantener tokens y usuario limpios en caso de fallo
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            setUser(null);
            return false;
        }
    };

    // 2. Función de Logout
    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('session_key'); // También limpiamos el session_key al hacer logout
        setUser(null);
        window.location.href = '/login'; 
    };


    const value = {
        user,
        isLoggedIn,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};