import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { Product } from '../types';

interface CartItem {
    productName: string;
    quantity: number;
    price: number;
}

export default function CreateOrderPage() {
    const navigate = useNavigate();
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [selectedProductId, setSelectedProductId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [discountCode, setDiscountCode] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/products?isAvailable=true').then(res => {
            setProducts(res.data.data);
        });
    }, []);

    const handleAddToCart = () => {
        const product = products.find(p => p.id === selectedProductId);
        if (!product) {
            alert('Please select a product');
            return;
        }

        const existingItem = cart.find(item => item.productName === product.name);
        if (existingItem) {
            setCart(cart.map(item =>
                item.productName === product.name
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            ));
        } else {
            setCart([...cart, {
                productName: product.name,
                quantity,
                price: parseFloat(product.price)
            }]);
        }

        setSelectedProductId('');
        setQuantity(1);
    };

    const handleRemoveFromCart = (productName: string) => {
        setCart(cart.filter(item => item.productName !== productName));
    };

    const calculateSubtotal = () => {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    const handleSubmit = async () => {
        if (cart.length === 0) {
            alert('Cart is empty');
            return;
        }

        setLoading(true);
        try {
            const payload: any = {
                items: cart
            };
            if (discountCode) {
                payload.discountCode = discountCode;
            }

            const res = await api.post('/orders', payload);
            const orderId = res.data.data.id;
            navigate(`/orders/${orderId}`);
        } catch (err: any) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to create order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <h1>Create New Order</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Left: Add Items */}
                <div>
                    <h2>Add Items</h2>
                    <div style={fieldStyle}>
                        <label>Select Product</label>
                        <select
                            value={selectedProductId}
                            onChange={e => setSelectedProductId(e.target.value)}
                            style={selectStyle}
                        >
                            <option value="">-- Choose a product --</option>
                            {products.map(product => (
                                <option key={product.id} value={product.id}>
                                    {product.name} - ฿{product.price}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={fieldStyle}>
                        <label>Quantity</label>
                        <input
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={e => setQuantity(parseInt(e.target.value) || 1)}
                            style={inputStyle}
                        />
                    </div>

                    <button onClick={handleAddToCart} style={addButtonStyle}>
                        Add to Cart
                    </button>
                </div>

                {/* Right: Cart */}
                <div>
                    <h2>Cart</h2>
                    {cart.length === 0 ? (
                        <p style={{ color: '#666' }}>No items in cart</p>
                    ) : (
                        <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: '#f0f0f0' }}>
                                <tr>
                                    <th>Item</th>
                                    <th>Qty</th>
                                    <th>Price</th>
                                    <th>Total</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {cart.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>{item.productName}</td>
                                        <td>{item.quantity}</td>
                                        <td>฿{item.price.toFixed(2)}</td>
                                        <td>฿{(item.price * item.quantity).toFixed(2)}</td>
                                        <td>
                                            <button
                                                onClick={() => handleRemoveFromCart(item.productName)}
                                                style={removeButtonStyle}
                                            >
                                                ✕
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    <div style={{ marginTop: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>
                        Subtotal: ฿{calculateSubtotal().toFixed(2)}
                    </div>

                    <div style={{ ...fieldStyle, marginTop: '1.5rem' }}>
                        <label>Discount Code (optional)</label>
                        <input
                            type="text"
                            value={discountCode}
                            onChange={e => setDiscountCode(e.target.value)}
                            style={inputStyle}
                            placeholder="e.g., SAVE10"
                        />
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={loading || cart.length === 0}
                        style={submitButtonStyle}
                    >
                        {loading ? 'Creating...' : 'Create Order'}
                    </button>
                </div>
            </div>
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

const selectStyle = {
    ...inputStyle
};

const addButtonStyle = {
    padding: '0.6rem 1.5rem',
    background: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 500
};

const removeButtonStyle = {
    padding: '0.2rem 0.5rem',
    background: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
};

const submitButtonStyle = {
    padding: '0.8rem 2rem',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '1.1rem',
    marginTop: '1rem',
    width: '100%'
};
