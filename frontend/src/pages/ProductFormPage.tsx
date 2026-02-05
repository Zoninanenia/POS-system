import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';

export default function ProductFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        isAvailable: true
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit && id) {
            api.get(`/products/${id}`).then(res => {
                const product = res.data.data;
                setFormData({
                    name: product.name,
                    price: product.price,
                    isAvailable: product.isAvailable
                });
            });
        }
    }, [id, isEdit]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price)
            };

            if (isEdit && id) {
                await api.patch(`/products/${id}`, payload);
            } else {
                await api.post('/products', payload);
            }

            navigate('/products');
        } catch (err) {
            console.error(err);
            alert('Failed to save product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '600px' }}>
            <h1>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>

            <form onSubmit={handleSubmit}>
                <div style={fieldStyle}>
                    <label>Product Name *</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        required
                        style={inputStyle}
                    />
                </div>

                <div style={fieldStyle}>
                    <label>Price (฿) *</label>
                    <input
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                        required
                        style={inputStyle}
                    />
                </div>

                <div style={fieldStyle}>
                    <label>
                        <input
                            type="checkbox"
                            checked={formData.isAvailable}
                            onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
                        />
                        {' '}Available for sale
                    </label>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button type="submit" disabled={loading} style={submitButtonStyle}>
                        {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
                    </button>
                    <button type="button" onClick={() => navigate('/products')} style={cancelButtonStyle}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

const fieldStyle = {
    marginBottom: '1rem'
};

const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '0.5rem',
    marginTop: '0.25rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem'
};

const submitButtonStyle = {
    padding: '0.6rem 1.5rem',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 500
};

const cancelButtonStyle = {
    padding: '0.6rem 1.5rem',
    background: '#666',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
};
