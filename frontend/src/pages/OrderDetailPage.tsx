import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { OrderStatus } from '../types';
import type { Order } from '../types';

export default function OrderDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchOrder = async () => {
        try {
            const res = await api.get(`/orders/${id}`);
            setOrder(res.data.data);
        } catch (err) {
            alert('Error loading order');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrder();
    }, [id]);

    const updateStatus = async (newStatus: OrderStatus) => {
        if (!window.confirm(`Change status to ${newStatus}?`)) return;
        try {
            await api.patch(`/orders/${id}/status`, { status: newStatus });
            fetchOrder();
        } catch (err: any) {
            alert(err.response?.data?.error?.message || 'Update failed');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!order) return <div>Not Found</div>;

    return (
        <div>
            <button onClick={() => navigate('/')}>&larr; Back</button>
            <h1>Order Detail</h1>
            <p><strong>ID:</strong> {order.id}</p>
            <p><strong>Status:</strong> {order.status}</p>
            <p><strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>

            <h3>Actions</h3>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                {Object.values(OrderStatus).map(status => (
                    <button key={status} onClick={() => updateStatus(status)}>
                        Mark as {status}
                    </button>
                ))}
            </div>

            <div style={{ display: 'flex', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                    <h3>Items</h3>
                    <table border={1} cellPadding={5} style={{ width: '100%' }}>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Qty</th>
                                <th>Price/Unit</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.items?.map((item: any) => (
                                <tr key={item.id}>
                                    <td>{item.productName}</td>
                                    <td>{item.quantity}</td>
                                    <td>{item.price}</td>
                                    <td>{(item.price * item.quantity).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                        <p>Subtotal: {order.total}</p>
                        <p>Discount: -{order.discountAmount} {order.discountCode && `(${order.discountCode})`}</p>
                        <h2>Total: {order.finalPrice}</h2>
                    </div>
                </div>

                <div style={{ flex: 1 }}>
                    <h3>Audit Logs</h3>
                    <ul>
                        {order.logs?.map((log: any) => (
                            <li key={log.id}>
                                <small>{new Date(log.timestamp).toLocaleString()}</small>
                                <br />
                                <strong>{log.action}</strong>
                                <pre>{JSON.stringify(log.details, null, 2)}</pre>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
