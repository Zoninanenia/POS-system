import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { SalesReport, PopularItem } from '../types';

export default function DashboardPage() {
    const [summary, setSummary] = useState<SalesReport | null>(null);
    const [popularItems, setPopularItems] = useState<PopularItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const [summaryRes, popularRes] = await Promise.all([
                api.get('/reports/sales-summary', { params }),
                api.get('/reports/popular-items', { params })
            ]);
            setSummary(summaryRes.data.data);
            setPopularItems(popularRes.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) return <div>Loading reports...</div>;

    return (
        <div>
            <h1>Dashboard</h1>

            {/* Date Range Filter */}
            <div style={{ marginBottom: '2rem', padding: '1rem', background: '#fff', borderRadius: '8px', border: '1px solid #ddd' }}>
                <h3 style={{ marginTop: 0 }}>Filter by Date Range</h3>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'end' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem' }}>Start Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={e => setStartDate(e.target.value)}
                            style={dateInputStyle}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem' }}>End Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={e => setEndDate(e.target.value)}
                            style={dateInputStyle}
                        />
                    </div>
                    <button onClick={fetchData} style={filterButtonStyle}>
                        Apply Filter
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                <div style={cardStyle}>
                    <h3>Revenue</h3>
                    <p style={{ fontSize: '1.5rem' }}>{summary?.totalRevenue}</p>
                </div>
                <div style={cardStyle}>
                    <h3>Orders</h3>
                    <p style={{ fontSize: '1.5rem' }}>{summary?.totalOrders}</p>
                </div>
                <div style={cardStyle}>
                    <h3>Avg Value</h3>
                    <p style={{ fontSize: '1.5rem' }}>{summary?.averageOrderValue}</p>
                </div>
                <div style={cardStyle}>
                    <h3>Discounts Given</h3>
                    <p style={{ fontSize: '1.5rem' }}>{summary?.totalDiscounts}</p>
                </div>
            </div>

            <h2>Popular Items</h2>
            <table border={1} cellPadding={8} style={{ width: '100%', maxWidth: '600px' }}>
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Sold Qty</th>
                        <th>Revenue</th>
                    </tr>
                </thead>
                <tbody>
                    {popularItems.map((item, idx) => (
                        <tr key={idx}>
                            <td>{item.productName}</td>
                            <td>{item.totalQuantity}</td>
                            <td>{item.totalRevenue}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

const cardStyle = {
    border: '1px solid #ddd',
    padding: '1rem',
    borderRadius: '8px',
    textAlign: 'center' as const,
    background: '#fff'
};

const dateInputStyle = {
    padding: '0.5rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem'
};

const filterButtonStyle = {
    padding: '0.5rem 1.5rem',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 500
};

