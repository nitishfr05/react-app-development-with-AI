import type { User } from '../types/auth';

const USERS_STORAGE_KEY = 'screenvault_users_v1';
const SESSION_STORAGE_KEY = 'screenvault_session_v1';
const DEMO_EMAIL = 'demo@screenvault.app';

interface StoredUserRecord {
  uid: string;
  email: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

type AuthListener = (user: User | null) => void;

const listeners = new Set<AuthListener>();

function notifyListeners(user: User | null): void {
  listeners.forEach((listener) => listener(user));
}

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`screenvault:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  // Fallback deterministic digest for environments without WebCrypto subtle
  let hash = 0;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash * 31 + password.charCodeAt(i)) | 0;
  }
  return `fallback_${hash}`;
}

function readStoredUsers(): StoredUserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeStoredUsers(users: StoredUserRecord[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    throw new Error('Unable to save account data in local storage.');
  }
}

function toPublicUser(record: StoredUserRecord): User {
  return {
    uid: record.uid,
    email: record.email,
    displayName: record.displayName,
    createdAt: record.createdAt,
  };
}

function saveSession(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    throw new Error('Unable to persist authentication session.');
  }
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export async function registerUser(
  email: string,
  password: string,
  displayName?: string,
): Promise<User> {
  const users = readStoredUsers();
  const existing = users.find((u) => u.email === email);

  if (existing) {
    throw new Error('An account with this email address already exists.');
  }

  const passwordHash = await hashPassword(password);
  const derivedName = displayName?.trim() || email.split('@')[0] || 'Viewer';
  const uid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const newRecord: StoredUserRecord = {
    uid,
    email,
    displayName: derivedName,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeStoredUsers([...users, newRecord]);
  const publicUser = toPublicUser(newRecord);
  saveSession(publicUser);
  notifyListeners(publicUser);
  return publicUser;
}

export async function loginUser(email: string, password: string): Promise<User> {
  const users = readStoredUsers();
  const record = users.find((u) => u.email === email);

  if (!record) {
    throw new Error('No account found with that email address.');
  }

  const passwordHash = await hashPassword(password);
  if (record.passwordHash !== passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const publicUser = toPublicUser(record);
  saveSession(publicUser);
  notifyListeners(publicUser);
  return publicUser;
}

export async function loginDemoUser(): Promise<User> {
  const users = readStoredUsers();
  const existingDemo = users.find((u) => u.email === DEMO_EMAIL);

  if (existingDemo) {
    const publicUser = toPublicUser(existingDemo);
    saveSession(publicUser);
    notifyListeners(publicUser);
    return publicUser;
  }

  return registerUser(DEMO_EMAIL, 'demo1234', 'Alex (Demo)');
}

export async function logoutUser(): Promise<void> {
  saveSession(null);
  notifyListeners(null);
}

export function subscribeToAuthChanges(callback: AuthListener): () => void {
  listeners.add(callback);
  callback(getCurrentUser());

  const handleStorage = (event: StorageEvent) => {
    if (event.key === SESSION_STORAGE_KEY) {
      callback(getCurrentUser());
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    listeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}
