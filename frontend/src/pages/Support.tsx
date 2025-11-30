// frontend/src/pages/Support.tsx
import React, { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const SupportPage: React.FC = () => {
    const { user, isLoggedIn } = useAuth();
    const [asunto, setAsunto] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [status, setStatus] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus(null);
        setLoading(true);

        // Si el usuario no está logueado, asumimos que el backend usará 
        // la información de contacto proporcionada o el ticket será anónimo
        const data = {
            asunto,
            mensaje,
            // Si el usuario está logueado, el backend lo identifica por el JWT.
            // No es necesario enviar el user_id aquí.
        };

        try {
            await api.post('/tickets_soporte/', data);
            setStatus('✅ Ticket de soporte enviado con éxito. Te responderemos pronto.');
            setAsunto('');
            setMensaje('');
        } catch (error) {
            console.error('Error al enviar ticket:', error);
            setStatus('❌ Error al enviar el ticket. Por favor, verifica tu conexión.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '600px', margin: '50px auto', border: '1px solid #eee', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <h2>🙋 Área de Soporte</h2>
            <p>Envíanos un mensaje si tienes alguna duda sobre tu pedido, producto o cuenta.</p>
            
            {isLoggedIn ? (
                <p style={{ fontWeight: 'bold', color: '#007bff' }}>Estás enviando esto como: {user?.username}</p>
            ) : (
                <p style={{ color: '#ff6600' }}>**Nota:** Si estás logueado, tu ticket se vinculará a tu cuenta automáticamente.</p>
            )}

            <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
                {status && <p style={{ color: status.startsWith('✅') ? 'green' : 'red', fontWeight: 'bold' }}>{status}</p>}

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Asunto:</label>
                    <input type="text" value={asunto} onChange={e => setAsunto(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}/>
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Mensaje:</label>
                    <textarea value={mensaje} onChange={e => setMensaje(e.target.value)} required rows={5} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}/>
                </div>

                <button 
                    type="submit" 
                    disabled={loading} 
                    style={{ 
                        padding: '10px 20px', 
                        backgroundColor: loading ? '#ccc' : '#007bff', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '5px', 
                        cursor: loading ? 'not-allowed' : 'pointer' 
                    }}
                >
                    {loading ? 'Enviando...' : 'Enviar Ticket'}
                </button>
            </form>
        </div>
    );
};

export default SupportPage;