import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header/Header';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { AuthView } from './pages/Auth/AuthView';
import { DiscoverView } from './pages/Discover/DiscoverView';
import { ShowDetailsView } from './pages/ShowDetails/ShowDetailsView';
import { WatchlistView } from './pages/Watchlist/WatchlistView';

function NotFoundView() {
  return (
    <div className="state-panel">
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to Discover
      </Link>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WatchlistProvider>
          <div className="app-shell">
            <Header />
            <main className="app-main">
              <Routes>
                <Route path="/" element={<DiscoverView />} />
                <Route path="/show/:id" element={<ShowDetailsView />} />
                <Route
                  path="/watchlist"
                  element={
                    <ProtectedRoute>
                      <WatchlistView />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auth"
                  element={
                    <PublicOnlyRoute>
                      <AuthView />
                    </PublicOnlyRoute>
                  }
                />
                <Route path="*" element={<NotFoundView />} />
              </Routes>
            </main>
            <footer className="app-footer">
              ScreenVault • Built with React, TypeScript &amp; MVVM • Series data via{' '}
              <a href="https://www.tvmaze.com/api" target="_blank" rel="noopener noreferrer">
                TVMaze API
              </a>
            </footer>
          </div>
        </WatchlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
