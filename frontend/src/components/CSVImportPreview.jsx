import { useState } from 'react';
import { Upload, X, Check, AlertCircle, Download } from 'lucide-react';
import Papa from 'papaparse';
import api from '../services/api';

/**
 * CSV Import component with preview and column mapping
 */
export default function CSVImportPreview({ onImportSuccess }) {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [mapping, setMapping] = useState({});
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);

    const requiredFields = [
        { key: 'name', label: 'Name', required: true },
        { key: 'category', label: 'Category', required: false },
        { key: 'quantity', label: 'Quantity', required: true },
        { key: 'unit', label: 'Unit', required: false },
        { key: 'purchaseDate', label: 'Purchase Date', required: false },
        { key: 'expiryDate', label: 'Expiry Date', required: false },
        { key: 'location', label: 'Location', required: false },
        { key: 'notes', label: 'Notes', required: false },
        { key: 'barcode', label: 'Barcode', required: false },
        { key: 'imageUrl', label: 'Image URL', required: false },
        { key: 'unitPrice', label: 'Unit Price', required: false },
    ];

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        if (!selectedFile.name.endsWith('.csv')) {
            setError('Please select a CSV file');
            return;
        }

        setFile(selectedFile);
        setError(null);
        setResult(null);

        // Parse CSV for preview
        Papa.parse(selectedFile, {
            preview: 6, // Show first 5 rows + header
            complete: (results) => {
                if (results.data && results.data.length > 0) {
                    const headers = results.data[0];
                    const rows = results.data.slice(1);

                    setPreview({
                        headers,
                        rows: rows.filter(row => row.some(cell => cell.trim())),
                    });

                    // Auto-map columns based on header names
                    const autoMapping = {};
                    headers.forEach((header, index) => {
                        const normalized = header.toLowerCase().trim();
                        const field = requiredFields.find(
                            f => f.key.toLowerCase() === normalized ||
                                f.label.toLowerCase() === normalized
                        );
                        if (field) {
                            autoMapping[field.key] = index;
                        }
                    });
                    setMapping(autoMapping);
                }
            },
            error: (error) => {
                setError('Failed to parse CSV file: ' + error.message);
            },
        });
    };

    const handleMappingChange = (fieldKey, columnIndex) => {
        setMapping(prev => ({
            ...prev,
            [fieldKey]: columnIndex === '' ? undefined : parseInt(columnIndex),
        }));
    };

    const validateMapping = () => {
        const errors = [];
        requiredFields.forEach(field => {
            if (field.required && mapping[field.key] === undefined) {
                errors.push(`${field.label} is required`);
            }
        });
        return errors;
    };

    const handleUpload = async () => {
        const errors = validateMapping();
        if (errors.length > 0) {
            setError(errors.join(', '));
            return;
        }

        setUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('mapping', JSON.stringify(mapping));

        try {
            const response = await api.post('/items/import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setResult({
                success: true,
                message: response.data.message || 'Import successful',
                processed: response.data.processed || 0,
                created: response.data.created || 0,
                errors: response.data.errors || [],
            });

            if (onImportSuccess) {
                onImportSuccess(response.data);
            }

            // Reset after success
            setTimeout(() => {
                setFile(null);
                setPreview(null);
                setMapping({});
                setResult(null);
            }, 3000);

        } catch (err) {
            console.error('Import error:', err);
            setError(err.response?.data?.message || 'Failed to import CSV');
            setResult({
                success: false,
                errors: err.response?.data?.errors || [],
            });
        } finally {
            setUploading(false);
        }
    };

    const downloadTemplate = () => {
        const headers = requiredFields.map(f => f.key).join(',');
        const example = 'Milk,Dairy,2,L,2025-12-01,2025-12-10,Refrigerator,Organic milk,,https://example.com/milk.jpg,4.99';
        const csv = `${headers}\n${example}`;

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'inventory_template.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const reset = () => {
        setFile(null);
        setPreview(null);
        setMapping({});
        setError(null);
        setResult(null);
    };

    return (
        <div className="csv-import-container">
            <div className="import-header">
                <h2>Import Items from CSV</h2>
                <button onClick={downloadTemplate} className="template-button">
                    <Download size={16} />
                    Download Template
                </button>
            </div>

            {!file ? (
                <div className="file-select-area">
                    <input
                        type="file"
                        accept=".csv"
                        onChange={handleFileSelect}
                        id="csv-file-input"
                        style={{ display: 'none' }}
                    />
                    <label htmlFor="csv-file-input" className="file-select-label">
                        <Upload size={48} />
                        <p><strong>Click to select CSV file</strong></p>
                        <p className="hint">or drag and drop</p>
                    </label>
                </div>
            ) : (
                <>
                    {preview && (
                        <div className="preview-section">
                            <div className="preview-header">
                                <h3>Preview & Column Mapping</h3>
                                <button onClick={reset} className="reset-button">
                                    <X size={16} />
                                    Cancel
                                </button>
                            </div>

                            <div className="mapping-section">
                                <p className="mapping-hint">
                                    Map CSV columns to item fields:
                                </p>
                                <div className="mapping-grid">
                                    {requiredFields.map(field => (
                                        <div key={field.key} className="mapping-row">
                                            <label>
                                                {field.label}
                                                {field.required && <span className="required">*</span>}
                                            </label>
                                            <select
                                                value={mapping[field.key] ?? ''}
                                                onChange={(e) => handleMappingChange(field.key, e.target.value)}
                                            >
                                                <option value="">-- Select Column --</option>
                                                {preview.headers.map((header, index) => (
                                                    <option key={index} value={index}>
                                                        {header || `Column ${index + 1}`}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="preview-table-container">
                                <p className="preview-hint">Preview (first 5 rows):</p>
                                <div className="preview-table-wrapper">
                                    <table className="preview-table">
                                        <thead>
                                            <tr>
                                                {preview.headers.map((header, index) => (
                                                    <th key={index}>{header || `Column ${index + 1}`}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {preview.rows.map((row, rowIndex) => (
                                                <tr key={rowIndex}>
                                                    {row.map((cell, cellIndex) => (
                                                        <td key={cellIndex}>{cell}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <button
                                onClick={handleUpload}
                                disabled={uploading}
                                className="upload-button"
                            >
                                {uploading ? (
                                    <>
                                        <div className="spinner"></div>
                                        Importing...
                                    </>
                                ) : (
                                    <>
                                        <Upload size={16} />
                                        Import Items
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}

            {error && (
                <div className="message error-message">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            )}

            {result && (
                <div className={`message ${result.success ? 'success-message' : 'error-message'}`}>
                    {result.success ? (
                        <>
                            <Check size={16} />
                            <div>
                                <strong>{result.message}</strong>
                                <p>Processed: {result.processed}, Created: {result.created}</p>
                            </div>
                        </>
                    ) : (
                        <>
                            <AlertCircle size={16} />
                            <div>
                                <strong>Import failed</strong>
                                {result.errors && result.errors.length > 0 && (
                                    <ul>
                                        {result.errors.map((err, idx) => (
                                            <li key={idx}>Row {err.row}: {err.error}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}

            <style jsx>{`
        .csv-import-container {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 24px;
        }

        .import-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .import-header h2 {
          margin: 0;
          color: white;
          font-size: 20px;
        }

        .template-button {
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.3);
          color: #a5b4fc;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          transition: all 0.2s;
        }

        .template-button:hover {
          background: rgba(99, 102, 241, 0.2);
          border-color: rgba(99, 102, 241, 0.5);
        }

        .file-select-area {
          border: 2px dashed rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          padding: 60px 20px;
          text-align: center;
        }

        .file-select-label {
          cursor: pointer;
          color: rgba(255, 255, 255, 0.7);
        }

        .file-select-label:hover {
          color: rgba(255, 255, 255, 0.9);
        }

        .file-select-label svg {
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .hint {
          font-size: 14px;
          opacity: 0.6;
        }

        .preview-section {
          margin-top: 24px;
        }

        .preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .preview-header h3 {
          margin: 0;
          color: white;
          font-size: 18px;
        }

        .reset-button {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
        }

        .mapping-section {
          margin-bottom: 24px;
        }

        .mapping-hint,
        .preview-hint {
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 12px;
          font-size: 14px;
        }

        .mapping-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 12px;
        }

        .mapping-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .mapping-row label {
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
        }

        .required {
          color: #ef4444;
          margin-left: 4px;
        }

        .mapping-row select {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          padding: 8px;
          border-radius: 6px;
          font-size: 14px;
        }

        .preview-table-wrapper {
          overflow-x: auto;
          margin-bottom: 20px;
        }

        .preview-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .preview-table th,
        .preview-table td {
          padding: 10px;
          text-align: left;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .preview-table th {
          background: rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.8);
          font-weight: 600;
        }

        .preview-table td {
          color: rgba(255, 255, 255, 0.7);
        }

        .upload-button {
          width: 100%;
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
        }

        .upload-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .message {
          margin-top: 16px;
          padding: 12px;
          border-radius: 8px;
          display: flex;
          align-items: start;
          gap: 12px;
          font-size: 14px;
        }

        .success-message {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #86efac;
        }

        .error-message {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
        }

        .message ul {
          margin: 8px 0 0 0;
          padding-left: 20px;
        }

        .message li {
          margin: 4px 0;
        }
      `}</style>
        </div>
    );
}
