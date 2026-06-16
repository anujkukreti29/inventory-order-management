import { useEffect, useState } from 'react';
import { dashboardApi, getErrorMessage } from '../api/api.js';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loader from '../components/Loader.jsx';
import StatCard from '../components/StatCard.jsx';
import { formatCurrency } from '../utils/formatters.js';

export default function Dashboard({ onNavigate }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError('');
        const response = await dashboardApi.get();
        setDashboard(response.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const lowStockProducts = dashboard?.low_stock_products || [];
  const lowStockCount = lowStockProducts.length;
  const hasLowStock = lowStockCount > 0;

  if (loading) return <Loader label="Loading dashboard" />;

  return (
    <section className="page dashboard-page">
      <div className="hero-card">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Inventory summary</h1>
          <p>Key counts and low-stock items.</p>
        </div>
        <div className="hero-actions">
          <button type="button" onClick={() => onNavigate('orders')}>Create order</button>
          <button type="button" className="secondary" onClick={() => onNavigate('products')}>Manage products</button>
        </div>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {dashboard && (
        <>
          <div className="stats-grid">
            <StatCard label="Products" value={dashboard.total_products} helper="Catalog items" tone="blue" />
            <StatCard label="Customers" value={dashboard.total_customers} helper="Saved contacts" tone="green" />
            <StatCard label="Orders" value={dashboard.total_orders} helper="Recorded orders" tone="violet" />
            <StatCard
              label="Low stock"
              value={lowStockCount}
              helper="5 units or fewer"
              tone={hasLowStock ? 'amber' : 'green'}
            />
          </div>

          <article className="card focus-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Stock review</p>
                <h3>Low-stock products</h3>
              </div>
              <span className={hasLowStock ? 'badge warning' : 'badge success'}>
                {hasLowStock ? `${lowStockCount} item${lowStockCount === 1 ? '' : 's'}` : 'None'}
              </span>
            </div>

            {!hasLowStock ? (
              <EmptyState
                title="No low-stock products"
                description="Products with 5 or fewer units will appear here."
                action={<button type="button" className="secondary" onClick={() => onNavigate('products')}>View products</button>}
              />
            ) : (
              <div className="table-wrapper modern-table">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Price</th>
                      <th>Available</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="product-cell">
                            <span className="product-dot" />
                            <strong>{product.name}</strong>
                          </div>
                        </td>
                        <td><code>{product.sku}</code></td>
                        <td>{formatCurrency(product.price)}</td>
                        <td><span className="badge warning">{product.quantity_in_stock} left</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </>
      )}
    </section>
  );
}
