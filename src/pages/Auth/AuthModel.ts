import { loginDemoUser, loginUser, logoutUser, registerUser } from '../../services/authService';
import type { User } from '../../types/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function validateCredentials(email: string, password: string): { cleanEmail: string; cleanPassword: string } {
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = password;

  if (!cleanEmail) {
    throw new Error('Email address is required.');
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!cleanPassword) {
    throw new Error('Password is required.');
  }
  if (cleanPassword.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  return { cleanEmail, cleanPassword };
}

export async function login(email: string, password: string): Promise<User> {
  const { cleanEmail, cleanPassword } = validateCredentials(email, password);
  return loginUser(cleanEmail, cleanPassword);
}

export async function register(
  email: string,
  password: string,
  displayName?: string,
): Promise<User> {
  const { cleanEmail, cleanPassword } = validateCredentials(email, password);
  const trimmedName = displayName?.trim();

  if (trimmedName !== undefined && trimmedName.length > 0 && trimmedName.length < 2) {
    throw new Error('Display name must be at least 2 characters long.');
  }

  return registerUser(cleanEmail, cleanPassword, trimmedName);
}

export async function loginWithDemoAccount(): Promise<User> {
  return loginDemoUser();
}

export async function logout(): Promise<void> {
  return logoutUser();
}
