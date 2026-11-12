export type UserRole = 'admin' | 'user';

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
}

const DEFAULT_ACCOUNTS: (UserAccount & { passwordHash: string })[] = [
  {
    id: 'usr-admin-01',
    username: 'admin',
    email: 'admin@partymode.fm',
    passwordHash: 'admin123',
    role: 'admin',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'usr-regular-01',
    username: 'partygoer',
    email: 'user@partymode.fm',
    passwordHash: 'user123',
    role: 'user',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

const STORAGE_USERS_KEY = 'partymode_auth_users';
const STORAGE_SESSION_KEY = 'partymode_auth_session';

const hasStorage = () => typeof localStorage !== 'undefined';

export class AuthService {
  static getUsers(): (UserAccount & { passwordHash: string })[] {
    if (!hasStorage()) return DEFAULT_ACCOUNTS;
    const stored = localStorage.getItem(STORAGE_USERS_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_ACCOUNTS;
    }
  }

  static getCurrentUser(): UserAccount | null {
    if (!hasStorage()) return null;
    const stored = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!stored) {
      return null;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }

  static login(email: string, password: string): { user: UserAccount } {
    const users = this.getUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.passwordHash === password
    );

    if (!found) {
      throw new Error('Invalid email or password.');
    }

    const sessionUser: UserAccount = {
      id: found.id,
      username: found.username,
      email: found.email,
      role: found.role,
      avatarUrl: found.avatarUrl,
      createdAt: found.createdAt,
    };

    if (hasStorage()) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(sessionUser));
    }

    return { user: sessionUser };
  }

  static register(username: string, email: string, password: string, role: UserRole = 'user'): { user: UserAccount } {
    if (!username || !email || !password) {
      throw new Error('All fields are required.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const users = this.getUsers();
    const exists = users.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() || u.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (exists) {
      throw new Error('An account with this email or username already exists.');
    }

    const newUser: UserAccount & { passwordHash: string } = {
      id: `usr-${Date.now()}`,
      username: username.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: password,
      role,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      createdAt: new Date().toISOString(),
    };

    const updated = [...users, newUser];
    if (hasStorage()) {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updated));
    }

    const sessionUser: UserAccount = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      avatarUrl: newUser.avatarUrl,
      createdAt: newUser.createdAt,
    };

    if (hasStorage()) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(sessionUser));
    }

    return { user: sessionUser };
  }

  static logout(): void {
    if (hasStorage()) {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    }
  }

  static switchRole(role: UserRole): UserAccount {
    const current = this.getCurrentUser();
    if (!current) {
      throw new Error('No user is currently logged in.');
    }
    const updated: UserAccount = { ...current, role };
    if (hasStorage()) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updated));
    }
    return updated;
  }
}
