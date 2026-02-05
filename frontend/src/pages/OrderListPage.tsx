import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { OrderStatus } from '../types';
import type { Order } from '../types';

export default function OrderListPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('');

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const params: any = {};
            if (statusFilter) params.status = statusFilter;

            const res = await api.get('/orders', { params });
            setOrders(res.data.data);
        } catch (err) {
            console.error(err);
            alert('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [statusFilter]);

    return (
        <div>
            <h1>Orders</h1>
            <div style={{ marginBottom: '1rem' }}>
                <label>Status Filter: </label>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                    <option value="">All</option>
                    {Object.values(OrderStatus).map(s => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
                <button onClick={fetchOrders} style={{ marginLeft: '1rem' }}>Refresh</button>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Status</th>
                            <th>Total</th>
                            <th>Discount</th>
                            <th>Final Price</th>
                            <th>Created At</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td>{order.id.substring(0, 8)}...</td>
                                <td>{order.status}</td>
                                <td>{order.total}</td>
                                <td>{order.discountAmount}</td>
                                <td>{order.finalPrice}</td>
                                <td>{new Date(order.createdAt).toLocaleString()}</td>
                                <td>
                                    <Link to={`/orders/${order.id}`}>View</Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
