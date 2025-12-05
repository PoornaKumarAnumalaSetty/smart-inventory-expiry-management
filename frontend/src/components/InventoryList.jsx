import React, { useEffect, useState } from 'react';
import api from '../api';
import { Trash2, Edit, AlertTriangle, Plus } from 'lucide-react';
import AddItemForm from './AddItemForm';

const InventoryList = () => {
    const [items, setItems] = useState([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const res = await api.get('/items');
            setItems(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await api.delete(`/items/${id}`);
                setItems(items.filter(item => item.id !== id));
            } catch (err) {
                console.error(err);
            }
        }
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(filter.toLowerCase()) ||
        item.category?.toLowerCase().includes(filter.toLowerCase())
    );

    const isExpiringSoon = (dateStr) => {
        if (!dateStr) return false;
        const date = new Date(dateStr);
        const today = new Date();
        const diffTime = date - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7 && diffDays >= 0;
    };

    const handleItemAdded = (newItem) => {
        setItems([...items, newItem]);
        setShowAddForm(false);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl">Inventory</h2>
                <div className="flex gap-3 items-center">
                    <input
                        type="text"
                        placeholder="Search items..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="input-field"
                        style={{ width: '300px' }}
                    />
                    <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="btn btn-primary"
                    >
                        <Plus size={20} />
                        Add Item
                    </button>
                </div>
            </div>

            {showAddForm && (
                <div className="mb-6">
                    <AddItemForm
                        onItemAdded={handleItemAdded}
                        onClose={() => setShowAddForm(false)}
                    />
                </div>
            )}

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total Value</th>
                            <th>Expiry Date</th>
                            <th>Location</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredItems.map(item => (
                            <tr key={item.id} className={isExpiringSoon(item.expiryDate) ? 'bg-red-50/50' : ''}>
                                <td>
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">{item.name}</span>
                                        {isExpiringSoon(item.expiryDate) && (
                                            <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded flex items-center gap-1 border border-yellow-200" title="Expiring Soon! Use or Donate.">
                                                <AlertTriangle size={12} /> Expiring
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td>{item.category}</td>
                                <td>{item.quantity} {item.unit}</td>
                                <td>
                                    {item.unitPrice !== undefined && item.unitPrice !== null ? (
                                        <span className="font-medium text-green-400">
                                            ${Number(item.unitPrice).toFixed(2)}
                                        </span>
                                    ) : (
                                        <span className="text-gray-500">-</span>
                                    )}
                                </td>
                                <td>
                                    {item.unitPrice !== undefined && item.unitPrice !== null && item.quantity !== undefined && item.quantity !== null ? (
                                        <span className="font-semibold text-blue-400">
                                            ${(Number(item.unitPrice) * Number(item.quantity)).toFixed(2)}
                                        </span>
                                    ) : (
                                        <span className="text-gray-500">-</span>
                                    )}
                                </td>
                                <td className={isExpiringSoon(item.expiryDate) ? 'text-danger font-semibold' : ''}>
                                    {item.expiryDate}
                                </td>
                                <td>{item.location}</td>
                                <td>
                                    <button className="btn btn-ghost p-2 text-danger hover:bg-red-50" onClick={() => handleDelete(item.id)}>
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InventoryList;
