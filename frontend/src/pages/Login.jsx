import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Lock, Mail, Loader2 } from 'lucide-react';
import { loginRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

/**
 * Clean, bright login page with validation, error message, and loading state.
 */
export default function Login() {
  const [email, setEmail] = useState('admin@nexus.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await loginRequest(email.trim(), password);
      login(data.access_token, data.user);
      toast.success('Welcome back!', `Signed in as ${data.user.name}`);
      navigate('/dashboard');
    } catch (err) {
      const msg =
        err.response?.data?.detail || err.message || 'Login failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-canvas to-emerald-50 dark:from-canvas dark:via-canvas dark:to-slate-900 p-4">
      <div className="nexus-card w-full max-w-md p-8 shadow-lg">
        {/* Brand */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md mb-3">
            <Activity className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-content">NEXUS</h1>
          <p className="text-sm text-content-muted mt-1">
            AI-Powered Infrastructure Monitoring
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-content mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-subtle" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nexus.local"
                className="nexus-input pl-9"
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-content mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-subtle" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="nexus-input pl-9"
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="nexus-btn-primary w-full py-2.5">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-elevated px-4 py-3 text-center text-xs text-content-muted">
          Demo login: <span className="font-mono font-medium text-content">admin@nexus.local</span>
          {' / '}
          <span className="font-mono font-medium text-content">admin123</span>
        </div>
      </div>
    </div>
  );
}
