import { Platform } from 'react-native';

const SESSION_KEY = 'todo_app_session';
const EMAIL_KEY = 'todo_app_last_email';
const LISTS_KEY = 'todo_app_custom_lists';

function getWebStorage(): Storage | null {
  if (Platform.OS !== 'web') return null;
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function saveSessionUser(user: { id: number; name: string; email: string }): void {
  const storage = getWebStorage();
  if (!storage) return;
  try {
    storage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email }));
    storage.setItem(EMAIL_KEY, user.email);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function loadSessionUser(): { id: number; name: string; email: string } | null {
  const storage = getWebStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.id === 'number' &&
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return { id: parsed.id, name: parsed.name, email: parsed.email };
    }
  } catch {
    return null;
  }
  return null;
}

export function clearSessionUser(): void {
  const storage = getWebStorage();
  if (!storage) return;
  try {
    storage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function saveLastEmail(email: string): void {
  const storage = getWebStorage();
  if (!storage) return;
  try {
    storage.setItem(EMAIL_KEY, email.trim().toLowerCase());
  } catch {
    // Ignore
  }
}

export function loadLastEmail(): string {
  const storage = getWebStorage();
  if (!storage) return '';
  try {
    return storage.getItem(EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveCustomLists(lists: string[]): void {
  const storage = getWebStorage();
  if (!storage) return;
  try {
    storage.setItem(LISTS_KEY, JSON.stringify(lists));
  } catch {
    // Ignore
  }
}

export function loadCustomLists(fallback: string[]): string[] {
  const storage = getWebStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(LISTS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}
