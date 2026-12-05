import { useCallback, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { AuthMode } from '../../types/auth';
import { login, loginWithDemoAccount, register } from './AuthModel';

interface LocationState {
  from?: string;
}

export function useAuthViewModel() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = (location.state as LocationState | null)?.from || '/';

  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setLoading(true);
      setError(null);

      try {
        if (mode === 'login') {
          await login(email, password);
        } else {
          await register(email, password, displayName);
        }
        setPassword('');
        navigate(redirectPath, { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication failed.');
      } finally {
        setLoading(false);
      }
    },
    [mode, email, password, displayName, navigate, redirectPath],
  );

  const handleDemoLogin = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await loginWithDemoAccount();
      setPassword('');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setLoading(false);
    }
  }, [navigate, redirectPath]);

  return {
    mode,
    displayName,
    setDisplayName,
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    toggleMode,
    handleSubmit,
    handleDemoLogin,
  };
}
