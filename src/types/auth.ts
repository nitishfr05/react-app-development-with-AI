export interface User {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export type AuthMode = 'login' | 'register';

export interface AuthCredentials {
  email: string;
  password: string;
  displayName?: string;
}
