import React, { useState } from 'react';
import api from '../api';
import { Upload, Download, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const ImportExport = () => {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState(''); // 'success', 'error', 'info'
    const [uploading, setUploading] = useState(false);
    const [exporting, setExporting] = useState(false);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        setMessage('');

        if (selectedFile) {
            // Validate file type
            if (!selectedFile.name.endsWith('.csv')) {
                setMessage('Please select a CSV file');
                setMessageType('error');
                setFile(null);
                e.target.value = '';
            } else {
                setMessage(`Selected: ${selectedFile.name}`);
                setMessageType('info');
            }
        }
    };

    const handleImport = async (e) => {
        e.preventDefault();
        if (!file) {
            setMessage('Please select a file first');
            setMessageType('error');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        setMessage('Uploading...');
        setMessageType('info');

        try {
            await api.post('/items/import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setMessage('✓ Import successful! Items have been added to your inventory.');
            setMessageType('success');
            setFile(null);
            // Reset file input
            document.getElementById('csv-file-input').value = '';

            // Refresh page after 2 seconds to show new items
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        } catch (err) {
            console.error('Import error:', err);
            const errorMsg = err.response?.data?.message || err.message || 'Import failed. Please check your CSV format.';
            setMessage(`✗ ${errorMsg}`);
            setMessageType('error');
        } finally {
            setUploading(false);
        }
    };

    const handleExport = async () => {
        setExporting(true);
        try {
            const response = await api.get('/items/export', {
                responseType: 'blob',
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;

            // Generate filename with current date
            const date = new Date().toISOString().split('T')[0];
            link.setAttribute('download', `inventory_${date}.csv`);

            document.body.appendChild(link);
            link.click();
            link.remove();

            setMessage('✓ Export successful! File downloaded.');
            setMessageType('success');

            // Clear message after 3 seconds
            setTimeout(() => {
                setMessage('');
            }, 3000);
        } catch (err) {
            console.error('Export failed', err);
            setMessage('✗ Export failed. Please try again.');
            setMessageType('error');
        } finally {
            setExporting(false);
        }
    };

    const downloadTemplate = () => {
        const csvContent = `name,category,quantity,unit,unitPrice,purchaseDate,expiryDate,location,notes,barcode,imageUrl
Fresh Milk,Dairy,2,L,4.99,2025-12-01,2025-12-10,Refrigerator,Organic milk,,
Bread,Bakery,1,pcs,2.49,2025-12-04,2025-12-06,Pantry,Whole wheat,,
Apples,Fruits,5,kg,1.99,2025-12-03,2025-12-15,Counter,Red delicious,,`;

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'inventory_template.csv');
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const getMessageIcon = () => {
        switch (messageType) {
            case 'success':
                return <CheckCircle size={20} className="text-green-600" />;
            case 'error':
                return <XCircle size={20} className="text-red-600" />;
            case 'info':
                return <AlertCircle size={20} className="text-blue-600" />;
            default:
                return null;
        }
    };

    const getMessageClass = () => {
        switch (messageType) {
            case 'success':
                return 'bg-green-50 border-green-200 text-green-700';
            case 'error':
                return 'bg-red-50 border-red-200 text-red-700';
            case 'info':
                return 'bg-blue-50 border-blue-200 text-blue-700';
            default:
                return '';
        }
    };

    return (
        <div>
            <h2 className="text-2xl mb-6">Import / Export</h2>

            {message && (
                <div className={`flex items-center gap-2 px-4 py-3 rounded-xl mb-6 border ${getMessageClass()}`}>
                    {getMessageIcon()}
                    <span>{message}</span>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {/* Import Section */}
                <div className="glass-panel">
                    <h3 className="text-xl mb-4 flex items-center gap-2">
                        <Upload className="text-indigo-600" />
                        Import CSV
                    </h3>

                    <form onSubmit={handleImport} className="flex flex-col gap-4">
                        <div>
                            <label className="label">Select CSV File</label>
                            <input
                                id="csv-file-input"
                                type="file"
                                accept=".csv"
                                onChange={handleFileChange}
                                className="input-field"
                                disabled={uploading}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!file || uploading}
                        >
                            <Upload size={18} />
                            {uploading ? 'Uploading...' : 'Upload CSV'}
                        </button>
                    </form>

                    <div className="mt-6 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                            <FileText size={16} />
                            CSV Format
                        </h4>
                        <p className="text-sm text-gray-600 mb-3">
                            Your CSV file should include the following columns:
                        </p>
                        <code className="text-xs bg-white px-2 py-1 rounded block overflow-x-auto">
                            name, category, quantity, unit, unitPrice, purchaseDate, expiryDate, location, notes, barcode, imageUrl
                        </code>
                        <button
                            onClick={downloadTemplate}
                            className="btn btn-secondary mt-3 text-sm"
                        >
                            <Download size={16} />
                            Download Template
                        </button>
                    </div>
                </div>

                {/* Export Section */}
                <div className="glass-panel">
                    <h3 className="text-xl mb-4 flex items-center gap-2">
                        <Download className="text-indigo-600" />
                        Export CSV
                    </h3>

                    <p className="mb-4 text-gray-600">
                        Download your entire inventory as a CSV file. This is useful for:
                    </p>

                    <ul className="list-disc list-inside mb-6 text-sm text-gray-600 space-y-1">
                        <li>Creating backups of your data</li>
                        <li>Analyzing inventory in spreadsheet software</li>
                        <li>Sharing inventory with team members</li>
                        <li>Importing into other systems</li>
                    </ul>

                    <button
                        onClick={handleExport}
                        className="btn btn-primary"
                        disabled={exporting}
                    >
                        <Download size={18} />
                        {exporting ? 'Exporting...' : 'Download CSV'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImportExport;
