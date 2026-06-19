import React, { Component, useState } from 'react';
import { DataProvider } from './context/DataContext';
import Dashboard from './pages/Dashboard';
import Login from './components/Auth/Login';
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * ErrorBoundary catches JavaScript errors anywhere in the child component tree,
 * logs those errors, and displays a premium fallback UI.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg flex items-center justify-center p-6 text-text font-sans">
          <div className="bg-surface border border-border rounded-2xl p-8 max-w-md w-full shadow-2xl text-center flex flex-col items-center gap-4 animate-[scaleIn_0.2s_ease-out]">
            <AlertCircle className="w-14 h-14 text-danger animate-pulse" />
            <h1 className="font-heading font-bold text-lg text-text">Application Error</h1>
            <p className="text-text-muted text-xs leading-relaxed max-h-32 overflow-y-auto w-full bg-bg/50 p-2.5 rounded-lg border border-border/40 font-mono text-left select-text">
              {this.state.error?.stack || this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              onClick={this.handleReload}
              className="mt-3 flex items-center justify-center gap-1.5 px-5 py-2.5 bg-accent hover:bg-accent/90 text-white text-xs font-heading font-bold rounded-lg cursor-pointer transition-colors shadow-lg shadow-accent/15 select-none"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    sessionStorage.getItem('isAuthenticated') === 'true'
  );

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    sessionStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('isAuthenticated');
  };

  return (
    <ErrorBoundary>
      {isAuthenticated ? (
        <DataProvider>
          <Dashboard onLogout={handleLogout} />
        </DataProvider>
      ) : (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
    </ErrorBoundary>
  );
}

export default App;
