import React, { useState } from 'react';
import api from '../api';
import { Plus, X } from 'lucide-react';

const AddItemForm = ({ onItemAdded, onClose }) => {
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        quantity: '',
        unit: 'pcs',
        unitPrice: '',
        purchaseDate: '',
        expiryDate: '',
        location: '',
        notes: '',
        barcode: '',
        imageUrl: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const categories = [
        'Food',
        'Beverages',
        'Dairy',
        'Meat',
        'Vegetables',
        'Fruits',
        'Bakery',
        'Frozen',
        'Canned',
        'Snacks',
        'Medicine',
        'Cosmetics',
        'Cleaning',
        'Other'
    ];

    const units = ['pcs', 'kg', 'g', 'L', 'mL', 'boxes', 'bottles', 'cans', 'packets'];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        // Validation
        if (!formData.name || !formData.category || !formData.quantity) {
            setError('Please fill in all required fields (Name, Category, Quantity)');
            setLoading(false);
            return;
        }

        try {
            const dataToSend = {
                ...formData,
                quantity: parseFloat(formData.quantity),
                unitPrice: formData.unitPrice ? parseFloat(formData.unitPrice) : null
            };

            const response = await api.post('/items', dataToSend);
            setSuccess(true);

            // Reset form
            setFormData({
                name: '',
                category: '',
                quantity: '',
                unit: 'pcs',
                unitPrice: '',
                purchaseDate: '',
                expiryDate: '',
                location: '',
                notes: '',
                barcode: '',
                imageUrl: ''
            });

            // Notify parent component
            if (onItemAdded) {
                onItemAdded(response.data);
            }

            // Show success message briefly
            setTimeout(() => {
                setSuccess(false);
            }, 3000);

        } catch (err) {
            console.error('Error adding item:', err);
            setError(err.response?.data?.message || 'Failed to add item. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-panel">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                    <Plus size={24} />
                    Add New Item
                </h3>
                {onClose && (
                    <button onClick={onClose} className="btn btn-ghost p-2">
                        <X size={20} />
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4">
                    Item added successfully!
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <div>
                        <label className="label">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="e.g., Fresh Milk"
                            required
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <label className="label">
                            Category <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="input-field"
                            required
                        >
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Quantity */}
                    <div>
                        <label className="label">
                            Quantity <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="e.g., 10"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                    {/* Unit */}
                    <div>
                        <label className="label">Unit</label>
                        <select
                            name="unit"
                            value={formData.unit}
                            onChange={handleChange}
                            className="input-field"
                        >
                            {units.map(unit => (
                                <option key={unit} value={unit}>{unit}</option>
                            ))}
                        </select>
                    </div>

                    {/* Unit Price */}
                    <div>
                        <label className="label">Unit Price ($)</label>
                        <input
                            type="number"
                            name="unitPrice"
                            value={formData.unitPrice || ''}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="e.g., 4.99"
                            min="0"
                            step="0.01"
                        />
                    </div>

                    {/* Purchase Date */}
                    <div>
                        <label className="label">Purchase Date</label>
                        <input
                            type="date"
                            name="purchaseDate"
                            value={formData.purchaseDate}
                            onChange={handleChange}
                            className="input-field"
                        />
                    </div>

                    {/* Expiry Date */}
                    <div>
                        <label className="label">Expiry Date</label>
                        <input
                            type="date"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleChange}
                            className="input-field"
                        />
                    </div>

                    {/* Location */}
                    <div>
                        <label className="label">Location</label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="e.g., Refrigerator, Shelf A"
                        />
                    </div>

                    {/* Barcode */}
                    <div>
                        <label className="label">Barcode</label>
                        <input
                            type="text"
                            name="barcode"
                            value={formData.barcode}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="e.g., 1234567890123"
                        />
                    </div>

                    {/* Image URL */}
                    <div className="md:col-span-2">
                        <label className="label">Image URL</label>
                        <input
                            type="url"
                            name="imageUrl"
                            value={formData.imageUrl}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="https://example.com/image.jpg"
                        />
                    </div>

                    {/* Notes */}
                    <div className="md:col-span-2">
                        <label className="label">Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            className="input-field"
                            rows="3"
                            placeholder="Additional notes about this item..."
                        />
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Adding...' : 'Add Item'}
                    </button>
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default AddItemForm;
