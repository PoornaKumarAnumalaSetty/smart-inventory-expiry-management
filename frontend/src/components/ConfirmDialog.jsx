import { X, AlertTriangle, CheckCircle, Info, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'warning', // warning, danger, success, info
    confirmButtonClass = ''
}) {
    if (!isOpen) return null;

    const getIcon = () => {
        switch (type) {
            case 'danger':
                return <AlertTriangle size={48} className="text-red-400" />;
            case 'success':
                return <CheckCircle size={48} className="text-green-400" />;
            case 'info':
                return <Info size={48} className="text-blue-400" />;
            case 'warning':
            default:
                return <HelpCircle size={48} className="text-yellow-400" />;
        }
    };

    const getConfirmButtonStyle = () => {
        if (confirmButtonClass) return confirmButtonClass;

        switch (type) {
            case 'danger':
                return 'bg-red-600 hover:bg-red-700';
            case 'success':
                return 'bg-green-600 hover:bg-green-700';
            case 'info':
                return 'bg-blue-600 hover:bg-blue-700';
            case 'warning':
            default:
                return 'bg-yellow-600 hover:bg-yellow-700';
        }
    };

    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <AnimatePresence>
            <div className="dialog-overlay" onClick={onClose}>
                <motion.div
                    className="dialog-content"
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ duration: 0.2 }}
                >
                    <button onClick={onClose} className="dialog-close">
                        <X size={20} />
                    </button>

                    <div className="dialog-icon">
                        {getIcon()}
                    </div>

                    <h2 className="dialog-title">{title}</h2>
                    <p className="dialog-message">{message}</p>

                    <div className="dialog-actions">
                        <button
                            onClick={onClose}
                            className="btn btn-secondary"
                        >
                            {cancelText}
                        </button>
                        <button
                            onClick={handleConfirm}
                            className={`btn ${getConfirmButtonStyle()}`}
                        >
                            {confirmText}
                        </button>
                    </div>
                </motion.div>

                <style jsx>{`
          .dialog-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            padding: 20px;
          }

          .dialog-content {
            background: rgba(31, 41, 55, 0.95);
            backdrop-filter: blur(20px);
            border-radius: 16px;
            max-width: 450px;
            width: 100%;
            padding: 32px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            position: relative;
          }

          .dialog-close {
            position: absolute;
            top: 16px;
            right: 16px;
            background: none;
            border: none;
            color: rgba(255, 255, 255, 0.5);
            cursor: pointer;
            padding: 4px;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
          }

          .dialog-close:hover {
            background: rgba(255, 255, 255, 0.1);
            color: rgba(255, 255, 255, 0.9);
          }

          .dialog-icon {
            display: flex;
            justify-content: center;
            margin-bottom: 20px;
          }

          .dialog-title {
            color: white;
            font-size: 24px;
            font-weight: 600;
            text-align: center;
            margin-bottom: 12px;
          }

          .dialog-message {
            color: rgba(255, 255, 255, 0.7);
            font-size: 16px;
            text-align: center;
            line-height: 1.5;
            margin-bottom: 24px;
          }

          .dialog-actions {
            display: flex;
            gap: 12px;
            justify-content: center;
          }

          .btn {
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            border: none;
            transition: all 0.2s;
          }

          .btn-secondary {
            background: rgba(255, 255, 255, 0.1);
            color: rgba(255, 255, 255, 0.9);
          }

          .btn-secondary:hover {
            background: rgba(255, 255, 255, 0.15);
          }
        `}</style>
            </div>
        </AnimatePresence>
    );
}
