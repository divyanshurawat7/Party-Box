import { describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from '../src/lib/auth/AuthService';

// Mock localStorage for node environment
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('PARTYMODE Authentication & Authorization Suite', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it('A1: Default admin account exists and can log in with valid credentials', () => {
    const { user } = AuthService.login('admin@partymode.fm', 'admin123');
    expect(user).toBeDefined();
    expect(user.role).toBe('admin');
    expect(user.email).toBe('admin@partymode.fm');
  });

  it('A2: Default standard user account exists and can log in', () => {
    const { user } = AuthService.login('user@partymode.fm', 'user123');
    expect(user).toBeDefined();
    expect(user.role).toBe('user');
  });

  it('A3: Rejects invalid credentials with clear error message', () => {
    expect(() => {
      AuthService.login('admin@partymode.fm', 'wrongpassword');
    }).toThrow('Invalid email or password.');

    expect(() => {
      AuthService.login('nonexistent@partymode.fm', 'password123');
    }).toThrow('Invalid email or password.');
  });

  it('A4: Registers a new user account with session persistence', () => {
    const username = `dj_test_${Date.now()}`;
    const email = `${username}@partymode.fm`;
    const { user } = AuthService.register(username, email, 'securepass123', 'user');

    expect(user).toBeDefined();
    expect(user.username).toBe(username);
    expect(user.email).toBe(email);
    expect(user.role).toBe('user');

    // Verify session persistence
    const current = AuthService.getCurrentUser();
    expect(current).not.toBeNull();
    expect(current?.email).toBe(email);
  });

  it('A5: Prevents duplicate account registrations with existing email', () => {
    expect(() => {
      AuthService.register('admin_duplicate', 'admin@partymode.fm', 'password123');
    }).toThrow('An account with this email or username already exists.');
  });

  it('A6: Enforces password minimum length of 6 characters', () => {
    expect(() => {
      AuthService.register('shortpass_user', 'short@partymode.fm', '123');
    }).toThrow('Password must be at least 6 characters.');
  });

  it('A7: Log out clears active session', () => {
    AuthService.login('admin@partymode.fm', 'admin123');
    expect(AuthService.getCurrentUser()?.email).toBe('admin@partymode.fm');

    AuthService.logout();
    const current = AuthService.getCurrentUser();
    expect(current).toBeNull();
  });

  it('A8: Supports role switching for testing administrator permissions', () => {
    AuthService.login('user@partymode.fm', 'user123');
    expect(AuthService.getCurrentUser()?.role).toBe('user');

    const updated = AuthService.switchRole('admin');
    expect(updated.role).toBe('admin');
    expect(AuthService.getCurrentUser()?.role).toBe('admin');
  });
});
