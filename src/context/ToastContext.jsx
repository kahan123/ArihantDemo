import React, { createContext, useContext, useState, useEffect } from 'react';
import { X, Check, Info } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            removeToast(id);
        }, 3000);
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div style={{
                position: 'fixed',
                bottom: '2rem',
                right: '2rem',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                {toasts.map(toast => (
                    <div key={toast.id} style={{
                        background: 'white',
                        color: '#1f2937',
                        padding: '1rem 1.5rem',
                        borderRadius: '0.75rem',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        minWidth: '300px',
                        borderLeft: `4px solid ${toast.type === 'success' ? '#22c55e' : '#ef4444'}`,
                        animation: 'slideIn 0.3s ease-out'
                    }}>
                        <div style={{
                            background: toast.type === 'success' ? '#dcfce7' : '#fee2e2',
                            padding: '0.25rem',
                            borderRadius: '50%',
                            display: 'flex'
                        }}>
                            {toast.type === 'success' ?
                                <Check size={16} color="#16a34a" /> :
                                <Info size={16} color="#dc2626" />
                            }
                        </div>
                        <span style={{ fontWeight: '500', flex: 1 }}>{toast.message}</span>
                        <button
                            onClick={() => removeToast(toast.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}
                        >
                            <X size={16} />
                        </button>
                    </div>
                ))}
            </div>
            <style>
                {`
                    @keyframes slideIn {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                `}
            </style>
        </ToastContext.Provider>
    );
};
