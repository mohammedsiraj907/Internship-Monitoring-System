import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container">
        {toasts.map((toast) => {
          let Icon = Info;
          let borderLeftColor = 'var(--primary-royal)';
          let iconColor = 'var(--primary-royal)';

          if (toast.type === 'success') {
            Icon = CheckCircle2;
            borderLeftColor = 'var(--accent-green)';
            iconColor = 'var(--accent-green)';
          } else if (toast.type === 'error') {
            Icon = XCircle;
            borderLeftColor = 'var(--accent-red)';
            iconColor = 'var(--accent-red)';
          } else if (toast.type === 'warning') {
            Icon = AlertTriangle;
            borderLeftColor = 'var(--accent-amber)';
            iconColor = 'var(--accent-amber)';
          }

          return (
            <div
              key={toast.id}
              className="toast-message"
              style={{
                borderLeft: `4px solid ${borderLeftColor}`,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                background: '#FFFFFF',
                borderRadius: '8px',
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)',
                marginBottom: '10px',
                minWidth: '300px',
                maxWidth: '450px',
                pointerEvents: 'auto',
                animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                position: 'relative'
              }}
            >
              <Icon size={20} style={{ color: iconColor, flexShrink: 0 }} />
              <div style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: 500, flex: 1, marginRight: '16px' }}>
                {toast.message}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  padding: '2px',
                  borderRadius: '4px'
                }}
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
