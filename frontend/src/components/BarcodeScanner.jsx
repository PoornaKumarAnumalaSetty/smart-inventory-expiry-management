import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, Loader2 } from 'lucide-react';

/**
 * Barcode scanner component using device camera
 */
export default function BarcodeScanner({ onScan, onClose }) {
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState(null);
    const [cameras, setCameras] = useState([]);
    const [selectedCamera, setSelectedCamera] = useState(null);
    const scannerRef = useRef(null);
    const html5QrCodeRef = useRef(null);

    useEffect(() => {
        // Get available cameras
        Html5Qrcode.getCameras()
            .then((devices) => {
                if (devices && devices.length > 0) {
                    setCameras(devices);
                    // Prefer back camera if available
                    const backCamera = devices.find(d => d.label.toLowerCase().includes('back'));
                    setSelectedCamera(backCamera?.id || devices[0].id);
                } else {
                    setError('No cameras found on this device');
                }
            })
            .catch((err) => {
                console.error('Error getting cameras:', err);
                setError('Failed to access camera. Please check permissions.');
            });

        return () => {
            stopScanning();
        };
    }, []);

    const startScanning = async () => {
        if (!selectedCamera) {
            setError('No camera selected');
            return;
        }

        try {
            setError(null);
            setScanning(true);

            html5QrCodeRef.current = new Html5Qrcode('barcode-reader');

            await html5QrCodeRef.current.start(
                selectedCamera,
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0
                },
                (decodedText, decodedResult) => {
                    console.log('Barcode scanned:', decodedText);

                    // Stop scanning and return result
                    stopScanning();

                    if (onScan) {
                        onScan(decodedText);
                    }
                },
                (errorMessage) => {
                    // Scanning errors are normal, ignore them
                }
            );
        } catch (err) {
            console.error('Error starting scanner:', err);
            setError('Failed to start camera. Please check permissions.');
            setScanning(false);
        }
    };

    const stopScanning = async () => {
        if (html5QrCodeRef.current) {
            try {
                await html5QrCodeRef.current.stop();
                html5QrCodeRef.current.clear();
                html5QrCodeRef.current = null;
            } catch (err) {
                console.error('Error stopping scanner:', err);
            }
        }
        setScanning(false);
    };

    const handleClose = () => {
        stopScanning();
        if (onClose) {
            onClose();
        }
    };

    return (
        <div className="barcode-scanner-modal">
            <div className="scanner-overlay" onClick={handleClose}></div>

            <div className="scanner-container">
                <div className="scanner-header">
                    <h3>Scan Barcode</h3>
                    <button onClick={handleClose} className="close-button">
                        <X size={24} />
                    </button>
                </div>

                <div className="scanner-content">
                    {error && (
                        <div className="error-message">
                            <X size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    {cameras.length > 1 && !scanning && (
                        <div className="camera-select">
                            <label>Select Camera:</label>
                            <select
                                value={selectedCamera || ''}
                                onChange={(e) => setSelectedCamera(e.target.value)}
                            >
                                {cameras.map((camera) => (
                                    <option key={camera.id} value={camera.id}>
                                        {camera.label || `Camera ${camera.id}`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div id="barcode-reader" className="scanner-viewport"></div>

                    {!scanning && !error && (
                        <button onClick={startScanning} className="start-button">
                            <Camera size={20} />
                            Start Scanning
                        </button>
                    )}

                    {scanning && (
                        <div className="scanning-indicator">
                            <Loader2 className="spinner" size={24} />
                            <p>Point camera at barcode...</p>
                        </div>
                    )}

                    <div className="scanner-instructions">
                        <p>Position the barcode within the frame</p>
                        <p>Make sure the barcode is well-lit and in focus</p>
                    </div>
                </div>
            </div>

            <style jsx>{`
        .barcode-scanner-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .scanner-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
        }

        .scanner-container {
          position: relative;
          background: rgba(31, 41, 55, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 16px;
          max-width: 500px;
          width: 90%;
          max-height: 90vh;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }

        .scanner-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .scanner-header h3 {
          margin: 0;
          color: white;
          font-size: 20px;
        }

        .close-button {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.7);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          transition: color 0.2s;
        }

        .close-button:hover {
          color: white;
        }

        .scanner-content {
          padding: 20px;
        }

        .camera-select {
          margin-bottom: 20px;
        }

        .camera-select label {
          display: block;
          color: rgba(255, 255, 255, 0.7);
          margin-bottom: 8px;
          font-size: 14px;
        }

        .camera-select select {
          width: 100%;
          padding: 10px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: white;
          font-size: 14px;
        }

        .scanner-viewport {
          width: 100%;
          min-height: 300px;
          border-radius: 12px;
          overflow: hidden;
          background: rgba(0, 0, 0, 0.3);
        }

        .start-button {
          width: 100%;
          margin-top: 20px;
          padding: 14px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: transform 0.2s;
        }

        .start-button:hover {
          transform: translateY(-2px);
        }

        .scanning-indicator {
          margin-top: 20px;
          text-align: center;
          color: rgba(255, 255, 255, 0.7);
        }

        .scanning-indicator p {
          margin-top: 12px;
        }

        .spinner {
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .scanner-instructions {
          margin-top: 20px;
          padding: 16px;
          background: rgba(99, 102, 241, 0.1);
          border-radius: 8px;
          border: 1px solid rgba(99, 102, 241, 0.2);
        }

        .scanner-instructions p {
          margin: 0;
          color: rgba(255, 255, 255, 0.6);
          font-size: 14px;
          line-height: 1.6;
        }

        .scanner-instructions p + p {
          margin-top: 4px;
        }

        .error-message {
          margin-bottom: 16px;
          padding: 12px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          color: #fca5a5;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }
      `}</style>
        </div>
    );
}
