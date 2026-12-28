export const LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 50,
  EMAIL_MAX: 100,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 64,
  TASK_TITLE_MAX: 120,
  LIST_NAME_MAX: 30,
  SUBTASK_MAX: 80,
  NOTES_MAX: 1000,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_MS: 30_000,
} as const;

export const RESERVED_LIST_NAMES = [
  'My Day',
  'Important',
  'Planned',
  'Assigned to me',
  'Flagged email',
  'Active',
  'Completed',
  'Tasks',
];

export type ValidationResult = {
  valid: boolean;
  value: string;
  error?: string;
};

export function sanitizeText(input: string, maxLength: number): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultilineText(input: string, maxLength: number): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .slice(0, maxLength);
}

export function validateName(raw: string): ValidationResult {
  const value = sanitizeText(raw, LIMITS.NAME_MAX + 1);
  if (!value) return { valid: false, value, error: 'Full name is required.' };
  if (value.length < LIMITS.NAME_MIN) {
    return { valid: false, value, error: `Name must be at least ${LIMITS.NAME_MIN} characters.` };
  }
  if (value.length > LIMITS.NAME_MAX) {
    return { valid: false, value, error: `Name must be ${LIMITS.NAME_MAX} characters or less.` };
  }
  if (!/^[\p{L}\s'-]+$/u.test(value)) {
    return { valid: false, value, error: 'Name can only contain letters, spaces, hyphens, or apostrophes.' };
  }
  return { valid: true, value };
}

export function validateEmail(raw: string): ValidationResult {
  const value = sanitizeText(raw, LIMITS.EMAIL_MAX + 1).toLowerCase();
  if (!value) return { valid: false, value, error: 'Email address is required.' };
  if (value.length > LIMITS.EMAIL_MAX) {
    return { valid: false, value, error: `Email must be ${LIMITS.EMAIL_MAX} characters or less.` };
  }
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
  if (!emailRegex.test(value)) {
    return { valid: false, value, error: 'Please enter a valid email address.' };
  }
  return { valid: true, value };
}

export type PasswordStrength = {
  score: number; // 0-4
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
};

export function getPasswordStrength(password: string): PasswordStrength {
  let score = 0;
  if (password.length >= LIMITS.PASSWORD_MIN) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: 'Weak' };
  if (score === 2) return { score, label: 'Fair' };
  if (score === 3) return { score, label: 'Good' };
  return { score, label: 'Strong' };
}

export function validatePassword(raw: string, isSignUp: boolean): ValidationResult {
  if (!raw) return { valid: false, value: '', error: 'Password is required.' };
  if (raw.length > LIMITS.PASSWORD_MAX) {
    return {
      valid: false,
      value: raw,
      error: `Password must be ${LIMITS.PASSWORD_MAX} characters or less.`,
    };
  }
  if (!isSignUp) {
    if (raw.length < 6) {
      return { valid: false, value: raw, error: 'Password must be at least 6 characters.' };
    }
    return { valid: true, value: raw };
  }
  if (raw.length < LIMITS.PASSWORD_MIN) {
    return {
      valid: false,
      value: raw,
      error: `Password must be at least ${LIMITS.PASSWORD_MIN} characters.`,
    };
  }
  if (!/[A-Za-z]/.test(raw) || !/\d/.test(raw)) {
    return {
      valid: false,
      value: raw,
      error: 'Password must include both letters and numbers.',
    };
  }
  return { valid: true, value: raw };
}

export function validateTaskTitle(raw: string): ValidationResult {
  const value = sanitizeText(raw, LIMITS.TASK_TITLE_MAX + 1);
  if (!value) return { valid: false, value, error: 'Task title cannot be empty.' };
  if (value.length > LIMITS.TASK_TITLE_MAX) {
    return {
      valid: false,
      value,
      error: `Task title must be ${LIMITS.TASK_TITLE_MAX} characters or less.`,
    };
  }
  return { valid: true, value };
}

export function validateListName(raw: string, existingLists: string[]): ValidationResult {
  const value = sanitizeText(raw, LIMITS.LIST_NAME_MAX + 1);
  if (!value) return { valid: false, value, error: 'List name cannot be empty.' };
  if (value.length > LIMITS.LIST_NAME_MAX) {
    return {
      valid: false,
      value,
      error: `List name must be ${LIMITS.LIST_NAME_MAX} characters or less.`,
    };
  }
  const lower = value.toLowerCase();
  if (RESERVED_LIST_NAMES.some((r) => r.toLowerCase() === lower)) {
    return { valid: false, value, error: `"${value}" is a reserved smart list name.` };
  }
  if (existingLists.some((l) => l.toLowerCase() === lower)) {
    return { valid: false, value, error: `List "${value}" already exists.` };
  }
  return { valid: true, value };
}

export function validateSubtaskTitle(raw: string): ValidationResult {
  const value = sanitizeText(raw, LIMITS.SUBTASK_MAX + 1);
  if (!value) return { valid: false, value, error: 'Step cannot be empty.' };
  if (value.length > LIMITS.SUBTASK_MAX) {
    return {
      valid: false,
      value,
      error: `Step must be ${LIMITS.SUBTASK_MAX} characters or less.`,
    };
  }
  return { valid: true, value };
}

export function validateNotes(raw: string): ValidationResult {
  const value = sanitizeMultilineText(raw, LIMITS.NOTES_MAX + 1);
  if (value.length > LIMITS.NOTES_MAX) {
    return {
      valid: false,
      value: value.slice(0, LIMITS.NOTES_MAX),
      error: `Notes must be ${LIMITS.NOTES_MAX} characters or less.`,
    };
  }
  return { valid: true, value };
}

export function isValidISODate(iso?: string): boolean {
  if (!iso) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/**
 * Generates a per-user random salt (works in web & React Native).
 */
export function generateSalt(): string {
  const chars = 'abcdef0123456789';
  let salt = '';
  for (let i = 0; i < 16; i++) {
    salt += chars[Math.floor(Math.random() * chars.length)];
  }
  return salt;
}

/**
 * Hashes a password with a salt using Web Crypto SHA-256 when available,
 * with a deterministic multi-round fallback for environments without crypto.subtle.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}:${salt}`;
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash (multi-round mixing)
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch ^ round, 2654435761);
      h2 = Math.imul(h2 ^ ch ^ (round << 1), 1597334677);
    }
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Constant-time string comparison to reduce timing side-channel exposure.
 */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
