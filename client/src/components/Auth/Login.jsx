import React, { useState, useEffect } from 'react';
import { Lock, User, Sparkles, AlertCircle, Sun, Moon, Layers } from 'lucide-react';
import { z } from 'zod';
import axios from 'axios';

// Schema for frontend Zod login validation
const loginSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters long")
    .max(50, "Username cannot exceed 50 characters")
    .regex(/^GLA_USER_10$/, "Access restricted. Only GLA_USER_10 is authorized."),
  password: z.string()
    .min(6, "Password must be at least 6 characters long"),
});

/**
 * Premium frontend Login page.
 * Guards the app and validates SuccessFactors credentials.
 */
export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  // Sync theme changes with document body
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    // Validate form inputs with Zod
    const validation = loginSchema.safeParse({
      username: username.trim(),
      password: password.trim(),
    });

    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post('/api/login', {
        username: username.trim(),
        password: password.trim(),
      });

      if (response.data?.success) {
        onLoginSuccess();
      } else {
        setError(response.data?.error || 'Authentication failed.');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Authentication Error:', err);
      const serverError = err.response?.data?.error || err.message || 'Server connection error during login.';
      setError(serverError);
      setIsLoading(false);
    }
  };

  const handleToggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center p-6 transition-colors duration-200 relative font-sans">
      
      {/* Floating Theme Toggle (top right) */}
      <div className="absolute top-6 right-6">
        <button
          onClick={handleToggleTheme}
          type="button"
          className="p-2.5 bg-surface border border-border hover:border-text-muted/40 rounded-full cursor-pointer transition-colors shadow-lg flex items-center justify-center"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-4.5 h-4.5 text-warning" />
          ) : (
            <Moon className="w-4.5 h-4.5 text-accent" />
          )}
        </button>
      </div>

      {/* Main card */}
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-8 shadow-2xl flex flex-col gap-6 animate-[scaleIn_0.25s_ease-out]">
        
        {/* Header Section */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shadow-lg shadow-accent/20 mb-1">
            <Layers className="w-6 h-6 text-white" />
          </div>
          
          <h1 className="font-heading font-extrabold text-xl tracking-tight text-text">
            HR Analytics Report
          </h1>
          <p className="text-xs text-text-muted">
            SAP SuccessFactors Self-Service Reporting Portal
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* User ID */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-heading font-bold uppercase tracking-wider text-text-muted">
              SuccessFactors User ID
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-text-muted absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                placeholder="e.g., GLA_USER_10"
                className="w-full bg-surface-2 border border-border text-text rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent font-sans transition-all placeholder-text-muted/30"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-heading font-bold uppercase tracking-wider text-text-muted">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-text-muted absolute left-3 pointer-events-none" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                placeholder="••••••••"
                className="w-full bg-surface-2 border border-border text-text rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent font-sans transition-all placeholder-text-muted/30"
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger text-xs font-medium rounded-xl p-3 flex items-start gap-2.5 animate-[fadeInUp_0.15s_ease-out]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full font-heading font-bold text-sm py-3 text-white bg-gradient-to-r from-accent to-accent-2 hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2 select-none"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                Validating session...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Authenticate
              </>
            )}
          </button>
        </form>

        {/* Disclaimer / Bottom note */}
        <span className="text-[10px] text-text-muted/50 text-center leading-normal mt-1 border-t border-border/40 pt-3">
          Authorized personnel only. Sessions are monitored and tracked.
        </span>

      </div>
    </div>
  );
}
