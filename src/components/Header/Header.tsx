import { useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { useWatchlist } from '../../context/useWatchlist';
import './Header.css';

interface HeaderSearchFormProps {
  initialQuery: string;
  onClearToHome: () => void;
  onSubmitQuery: (query: string) => void;
}

function HeaderSearchForm({
  initialQuery,
  onClearToHome,
  onSubmitQuery,
}: HeaderSearchFormProps) {
  const [searchInput, setSearchInput] = useState<string>(initialQuery);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitQuery(searchInput);
  };

  const handleClear = () => {
    setSearchInput('');
    onClearToHome();
  };

  return (
    <form className="site-header__search" onSubmit={handleSubmit} role="search">
      <input
        type="search"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        placeholder="Search TV series, anime, thrillers..."
        aria-label="Search TV series"
        className="site-header__search-input"
      />
      {searchInput && (
        <button
          type="button"
          onClick={handleClear}
          className="site-header__clear-btn"
          aria-label="Clear search"
        >
          ×
        </button>
      )}
      <button type="submit" className="btn btn-primary site-header__search-btn">
        Search
      </button>
    </form>
  );
}

export function Header() {
  const { user, logout } = useAuth();
  const { items } = useWatchlist();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const urlQuery = location.pathname === '/' ? (searchParams.get('q') ?? '') : '';

  const handleSearchSubmit = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      navigate('/');
      return;
    }
    navigate(`/?q=${encodeURIComponent(trimmed)}`);
  };

  const handleClearSearch = () => {
    if (location.pathname === '/') {
      navigate('/');
    }
  };

  const handleLogout = async () => {
    await logout();
    if (location.pathname === '/watchlist') {
      navigate('/');
    }
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="ScreenVault Home">
          <span className="site-header__logo" aria-hidden="true">
            ▶
          </span>
          <span className="site-header__brand-text">
            Screen<span>Vault</span>
          </span>
        </Link>

        <HeaderSearchForm
          key={`${location.pathname}:${urlQuery}`}
          initialQuery={urlQuery}
          onSubmitQuery={handleSearchSubmit}
          onClearToHome={handleClearSearch}
        />

        <nav className="site-header__nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `site-header__link${isActive ? ' site-header__link--active' : ''}`
            }
          >
            Discover
          </NavLink>

          <NavLink
            to="/watchlist"
            className={({ isActive }) =>
              `site-header__link${isActive ? ' site-header__link--active' : ''}`
            }
          >
            Watchlist
            {user && items.length > 0 && (
              <span className="site-header__badge" aria-label={`${items.length} saved shows`}>
                {items.length}
              </span>
            )}
          </NavLink>

          {user ? (
            <div className="site-header__user">
              <span className="site-header__username" title={user.email}>
                {user.displayName}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="btn btn-secondary site-header__auth-btn"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-secondary site-header__auth-btn">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
