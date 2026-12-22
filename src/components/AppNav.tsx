import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/builder', label: 'Builder' },
  { to: '/preview', label: 'Preview' },
  { to: '/proof', label: 'Proof' },
] as const;

export function AppNav() {
  const location = useLocation();
  const isMono = location.pathname === '/preview';

  return (
    <header className={`app-nav ${isMono ? 'app-nav--mono' : ''}`} role="banner">
      <Link to="/" className="app-nav__brand">
        <span className="app-nav__mark" aria-hidden="true" />
        <span>AI Resume Builder</span>
      </Link>

      <nav className="app-nav__links" aria-label="Primary navigation">
        {NAV_ITEMS.map((item, idx) => {
          const active = location.pathname === item.to;
          return (
            <span key={item.to} style={{ display: 'inline-flex', alignItems: 'center', gap: '16px' }}>
              {idx > 0 && (
                <span className="app-nav__sep" aria-hidden="true">
                  |
                </span>
              )}
              <Link
                to={item.to}
                className={`app-nav__link ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            </span>
          );
        })}
      </nav>
    </header>
  );
}
