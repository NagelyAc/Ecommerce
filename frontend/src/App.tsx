// frontend/src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Importamos los contextos
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Importamos el layout (marco general)
import Layout from './components/Layout';

// Importa todas tus páginas sin la extensión .tsx
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage'; // Asumiendo que existe
import ProductListPage from './pages/ProductList';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import SupportPage from './pages/Support';

const App: React.FC = () => {
    return (
        <Router>
            <AuthProvider>
                <CartProvider>
                    <Layout> 
                        <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/productos" element={<ProductListPage />} />
                            <Route path="/productos/:id" element={<ProductDetailPage />} />
                            <Route path="/cart" element={<CartPage />} />
                            <Route path="/checkout" element={<CheckoutPage />} />
                            <Route path="/support" element={<SupportPage />} />
                        </Routes>
                    </Layout>
                </CartProvider>
            </AuthProvider>
        </Router>
    );
};

export default App;