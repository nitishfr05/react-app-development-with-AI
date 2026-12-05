import { describe, expect, it } from 'vitest';
import { login, loginWithDemoAccount, logout, register } from '../pages/Auth/AuthModel';
import { getCurrentUser } from '../services/authService';

describe('AuthModel', () => {
  it('validates email format and password length', async () => {
    await expect(login('invalid-email', 'secret123')).rejects.toThrow(
      'Please enter a valid email address.',
    );
    await expect(register('alex@example.com', '12345')).rejects.toThrow(
      'Password must be at least 6 characters long.',
    );
  });

  it('registers, logs out, and logs back in with normalized email', async () => {
    const created = await register('  Alex@Example.com ', 'password123', 'Alex');
    expect(created.email).toBe('alex@example.com');
    expect(created.displayName).toBe('Alex');
    expect(getCurrentUser()?.uid).toBe(created.uid);

    await logout();
    expect(getCurrentUser()).toBeNull();

    await expect(login('alex@example.com', 'wrongpass')).rejects.toThrow(
      'Incorrect password. Please try again.',
    );

    const signedIn = await login('ALEX@example.com', 'password123');
    expect(signedIn.uid).toBe(created.uid);
  });

  it('supports instant demo account sign-in', async () => {
    const demo = await loginWithDemoAccount();
    expect(demo.email).toBe('demo@screenvault.app');
    expect(getCurrentUser()?.email).toBe('demo@screenvault.app');
  });
});
