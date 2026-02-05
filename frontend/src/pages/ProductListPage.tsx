import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { Product } from '../types';

export default function ProductListPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            fetchProducts();
        } catch (err) {
            console.error(err);
            alert('Failed to delete product');
        }
    };

    const toggleAvailability = async (product: Product) => {
        try {
            await api.patch(`/products/${product.id}`, {
                isAvailable: !product.isAvailable
            });
            fetchProducts();
        } catch (err) {
            console.error(err);
            alert('Failed to update product');
        }
    };

    if (loading) return <div>Loading products...</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h1>Product Menu</h1>
                <button onClick={() => navigate('/products/new')} style={buttonStyle}>
                    + Add Product
                </button>
            </div>

            <table border={1} cellPadding={10} style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ background: '#f0f0f0' }}>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Available</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map(product => (
                        <tr key={product.id}>
                            <td>{product.name}</td>
                            <td>฿{product.price}</td>
                            <td>
                                <button
                                    onClick={() => toggleAvailability(product)}
                                    style={{
                                        ...toggleButtonStyle,
                                        background: product.isAvailable ? '#4caf50' : '#f44336'
                                    }}
                                >
                                    {product.isAvailable ? 'Available' : 'Unavailable'}
                                </button>
                            </td>
                            <td>
                                <button onClick={() => navigate(`/products/${product.id}/edit`)} style={editButtonStyle}>
                                    Edit
                                </button>
                                <button onClick={() => handleDelete(product.id)} style={deleteButtonStyle}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {products.length === 0 && (
                <p style={{ textAlign: 'center', marginTop: '2rem', color: '#666' }}>
                    No products yet. Click "Add Product" to create one.
                </p>
            )}
        </div>
    );
}

const buttonStyle = {
    padding: '0.5rem 1rem',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 500
};

const toggleButtonStyle = {
    padding: '0.3rem 0.8rem',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85rem'
};

const editButtonStyle = {
    padding: '0.3rem 0.8rem',
    background: '#ff9800',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginRight: '0.5rem'
};

const deleteButtonStyle = {
    padding: '0.3rem 0.8rem',
    background: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
};
