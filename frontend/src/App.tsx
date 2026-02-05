import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import OrderListPage from './pages/OrderListPage';
import OrderDetailPage from './pages/OrderDetailPage';
import DashboardPage from './pages/DashboardPage';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';
import CreateOrderPage from './pages/CreateOrderPage';

function App() {
  return (
    <BrowserRouter>
      <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
        <nav style={{
          padding: '1rem 2rem',
          background: '#ffffff',
          borderBottom: '2px solid #e0e0e0',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <h2 style={{ margin: 0, color: '#333' }}>POS System</h2>
            <Link to="/orders/new" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 500 }}>New Order</Link>
            <Link to="/" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 500 }}>Orders</Link>
            <Link to="/products" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 500 }}>Products</Link>
            <Link to="/dashboard" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 500 }}>Dashboard</Link>
          </div>
        </nav>

        <main style={{ padding: '2rem' }}>
          <Routes>
            <Route path="/" element={<OrderListPage />} />
            <Route path="/orders/new" element={<CreateOrderPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/products/:id/edit" element={<ProductFormPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
