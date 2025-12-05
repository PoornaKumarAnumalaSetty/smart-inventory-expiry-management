import { useState, useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

let toastId = 0;
const toastListeners = new Set();

export const toast = {
    success: (message, duration = 3000) => {
        showToast({ type: 'success', message, duration });
    },
    error: (message, duration = 5000) => {
        showToast({ type: 'error', message, duration });
    },
    info: (message, duration = 3000) => {
        showToast({ type: 'info', message, duration });
    },
    warning: (message, duration = 4000) => {
        showToast({ type: 'warning', message, duration });
    }
};

function showToast(toast) {
    const id = ++toastId;
    const toastWithId = { ...toast, id };
    toastListeners.forEach(listener => listener(toastWithId));
}

export default function ToastContainer() {
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const listener = (toast) => {
            setToasts(prev => [...prev, toast]);

            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== toast.id));
            }, toast.duration);
        };

        toastListeners.add(listener);
        return () => toastListeners.delete(listener);
    }, []);

    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle size={20} />;
            case 'error': return <AlertCircle size={20} />;
            case 'warning': return <AlertTriangle size={20} />;
            case 'info': return <Info size={20} />;
            default: return <Info size={20} />;
        }
    };

    const getColors = (type) => {
        switch (type) {
            case 'success':
                return {
                    bg: 'rgba(34, 197, 94, 0.1)',
                    border: 'rgba(34, 197, 94, 0.3)',
                    color: '#86efac'
                };
            case 'error':
                return {
                    bg: 'rgba(239, 68, 68, 0.1)',
                    border: 'rgba(239, 68, 68, 0.3)',
                    color: '#fca5a5'
                };
            case 'warning':
                return {
                    bg: 'rgba(251, 191, 36, 0.1)',
                    border: 'rgba(251, 191, 36, 0.3)',
                    color: '#fcd34d'
                };
            case 'info':
                return {
                    bg: 'rgba(59, 130, 246, 0.1)',
                    border: 'rgba(59, 130, 246, 0.3)',
                    color: '#93c5fd'
                };
            default:
                return {
                    bg: 'rgba(255, 255, 255, 0.1)',
                    border: 'rgba(255, 255, 255, 0.3)',
                    color: '#ffffff'
                };
        }
    };

    return (
        <div className="toast-container">
            <AnimatePresence>
                {toasts.map(toast => {
                    const colors = getColors(toast.type);
                    return (
                        <motion.div
                            key={toast.id}
                            className="toast"
                            initial={{ opacity: 0, y: -20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 100, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            style={{
                                background: colors.bg,
                                borderColor: colors.border,
                                color: colors.color
                            }}
                        >
                            <div className="toast-icon">
                                {getIcon(toast.type)}
                            </div>
                            <div className="toast-message">
                                {toast.message}
                            </div>
                            <button
                                onClick={() => removeToast(toast.id)}
                                className="toast-close"
                            >
                                <X size={16} />
                            </button>
                        </motion.div>
                    );
                })}
            </AnimatePresence>

            <style jsx>{`
        .toast-container {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-width: 400px;
        }

        .toast {
          backdrop-filter: blur(20px);
          border: 1px solid;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
          min-width: 300px;
        }

        .toast-icon {
          flex-shrink: 0;
        }

        .toast-message {
          flex: 1;
          font-size: 14px;
          line-height: 1.4;
        }

        .toast-close {
          background: none;
          border: none;
          color: inherit;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.7;
          transition: opacity 0.2s;
        }

        .toast-close:hover {
          opacity: 1;
          background: rgba(255, 255, 255, 0.1);
        }

        @media (max-width: 640px) {
          .toast-container {
            left: 20px;
            right: 20px;
            max-width: none;
          }

          .toast {
            min-width: auto;
          }
        }
      `}</style>
        </div>
    );
}
