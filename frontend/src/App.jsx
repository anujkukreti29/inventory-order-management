import { useEffect, useMemo, useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import Customers from './pages/Customers.jsx';
import Orders from './pages/Orders.jsx';

const pages = {
  dashboard: Dashboard,
  products: Products,
  customers: Customers,
  orders: Orders,
};

const navItems = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'products', label: 'Products' },
  { key: 'customers', label: 'Customers' },
  { key: 'orders', label: 'Orders' },
];

function getPageFromHash() {
  const page = window.location.hash.replace('#', '').trim();
  return pages[page] ? page : 'dashboard';
}

export default function App() {
  const [activePage, setActivePage] = useState(getPageFromHash);
  const ActivePage = pages[activePage];

  const today = useMemo(
    () => new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    }).format(new Date()),
    [],
  );

  useEffect(() => {
    function handleHashChange() {
      setActivePage(getPageFromHash());
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  function navigate(page) {
    setActivePage(page);
    window.location.hash = page === 'dashboard' ? '' : page;
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">SF</div>
          <div>
            <h1>StockFlow</h1>
            <p>Inventory & orders</p>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={activePage === item.key ? 'active' : ''}
              onClick={() => navigate(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="header-status">
          <span className="status-dot" />
          <span>{today}</span>
        </div>
      </header>

      <main className="main-content">
        <ActivePage onNavigate={navigate} />
      </main>
    </div>
  );
}
