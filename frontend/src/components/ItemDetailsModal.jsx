import { useState } from 'react';
import { X, Package, DollarSign, Calendar, MapPin } from 'lucide-react';
import api from '../services/api';

export default function ItemDetailsModal({ item, onClose, onUpdate }) {
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState(item);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        try {
            const response = await api.put(`/items/${item.id}`, formData);
            onUpdate(response.data);
            setEditing(false);
        } catch (error) {
            console.error('Error updating item:', error);
            alert('Failed to update item');
        } finally {
            setLoading(false);
        }
    };

    const getDaysUntilExpiry = () => {
        if (!item.expiryDate) return null;
        const today = new Date();
        const expiry = new Date(item.expiryDate);
        const diffTime = expiry - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const daysUntilExpiry = getDaysUntilExpiry();
    const isExpiringSoon = daysUntilExpiry !== null && daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
    const isExpired = daysUntilExpiry !== null && daysUntilExpiry < 0;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="text-2xl font-bold">{item.name}</h2>
                    <button onClick={onClose} className="btn btn-ghost p-2">
                        <X size={24} />
                    </button>
                </div>

                <div className="modal-body">
                    {/* Status Badge */}
                    {isExpired && (
                        <div className="alert alert-danger mb-4">
                            ⚠️ This item has expired!
                        </div>
                    )}
                    {isExpiringSoon && (
                        <div className="alert alert-warning mb-4">
                            ⏰ Expires in {daysUntilExpiry} day{daysUntilExpiry !== 1 ? 's' : ''}
                        </div>
                    )}

                    {/* Image */}
                    {item.thumbnailUrl && (
                        <div className="mb-4">
                            <img
                                src={item.thumbnailUrl}
                                alt={item.name}
                                className="w-full h-48 object-cover rounded-lg"
                            />
                        </div>
                    )}

                    {editing ? (
                        <div className="space-y-4">
                            <div>
                                <label className="label">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="input-field"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Quantity</label>
                                    <input
                                        type="number"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) })}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="label">Unit Price</label>
                                    <input
                                        type="number"
                                        value={formData.unitPrice || ''}
                                        onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) })}
                                        className="input-field"
                                        step="0.01"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label">Expiry Date</label>
                                <input
                                    type="date"
                                    value={formData.expiryDate || ''}
                                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="label">Location</label>
                                <input
                                    type="text"
                                    value={formData.location || ''}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="label">Notes</label>
                                <textarea
                                    value={formData.notes || ''}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    className="input-field"
                                    rows="3"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="detail-row">
                                <Package size={20} className="text-blue-400" />
                                <div>
                                    <div className="text-sm text-gray-400">Category</div>
                                    <div className="font-medium">{item.category}</div>
                                </div>
                            </div>

                            <div className="detail-row">
                                <Package size={20} className="text-green-400" />
                                <div>
                                    <div className="text-sm text-gray-400">Quantity</div>
                                    <div className="font-medium">{item.quantity} {item.unit}</div>
                                </div>
                            </div>

                            {item.unitPrice && (
                                <div className="detail-row">
                                    <DollarSign size={20} className="text-yellow-400" />
                                    <div>
                                        <div className="text-sm text-gray-400">Unit Price</div>
                                        <div className="font-medium">${item.unitPrice.toFixed(2)}</div>
                                    </div>
                                </div>
                            )}

                            {item.unitPrice && item.quantity && (
                                <div className="detail-row">
                                    <DollarSign size={20} className="text-green-400" />
                                    <div>
                                        <div className="text-sm text-gray-400">Total Value</div>
                                        <div className="font-medium text-lg">
                                            ${(item.unitPrice * item.quantity).toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {item.expiryDate && (
                                <div className="detail-row">
                                    <Calendar size={20} className="text-red-400" />
                                    <div>
                                        <div className="text-sm text-gray-400">Expiry Date</div>
                                        <div className="font-medium">{item.expiryDate}</div>
                                    </div>
                                </div>
                            )}

                            {item.location && (
                                <div className="detail-row">
                                    <MapPin size={20} className="text-purple-400" />
                                    <div>
                                        <div className="text-sm text-gray-400">Location</div>
                                        <div className="font-medium">{item.location}</div>
                                    </div>
                                </div>
                            )}

                            {item.notes && (
                                <div>
                                    <div className="text-sm text-gray-400 mb-1">Notes</div>
                                    <div className="bg-gray-800 p-3 rounded-lg">{item.notes}</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    {editing ? (
                        <>
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="btn btn-primary"
                            >
                                {loading ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                                onClick={() => {
                                    setFormData(item);
                                    setEditing(false);
                                }}
                                className="btn btn-secondary"
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setEditing(true)} className="btn btn-primary">
                                Edit
                            </button>
                            <button onClick={onClose} className="btn btn-secondary">
                                Close
                            </button>
                        </>
                    )}
                </div>
            </div>

            <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal-content {
          background: rgba(31, 41, 55, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 16px;
          max-width: 600px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .modal-header {
          padding: 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modal-body {
          padding: 24px;
        }

        .modal-footer {
          padding: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }

        .detail-row {
          display: flex;
          align-items: start;
          gap: 12px;
          padding: 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }

        .alert {
          padding: 12px 16px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .alert-danger {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
        }

        .alert-warning {
          background: rgba(251, 191, 36, 0.1);
          border: 1px solid rgba(251, 191, 36, 0.3);
          color: #fcd34d;
        }
      `}</style>
        </div>
    );
}
