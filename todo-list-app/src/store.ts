import { configureStore, createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import {
  generateSalt,
  hashPassword,
  isValidISODate,
  LIMITS,
  safeEqual,
  validateEmail,
  validateListName,
  validateName,
  validateNotes,
  validatePassword,
  validateTaskTitle,
} from './utils/validation';
import {
  clearSessionUser,
  loadCustomLists,
  loadSessionUser,
  saveCustomLists,
  saveLastEmail,
  saveSessionUser,
} from './utils/storage';

// Web: localhost, Android emulator: 10.0.2.2
// Real phone: use your PC IP, e.g. http://192.168.1.5:3000
const baseURL = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://10.0.2.2:3000';
const api = axios.create({
  baseURL,
  timeout: 6000,
  headers: { 'Content-Type': 'application/json' },
});

export const DEFAULT_CUSTOM_LISTS = ['Today', 'Yesterday', 'History'];
export const PROTECTED_LISTS = ['Yesterday', 'History'];

/**
 * Computes which time bucket a task belongs to based on its createdAt age:
 * - Same day / < 24h  -> 'Today'
 * - 1 day / 24h - 48h -> 'Yesterday'
 * - > 48h (older)     -> 'History'
 */
export function getTaskTimeBucket(task: Task): 'Today' | 'Yesterday' | 'History' {
  if (!task.createdAt) {
    if (task.list === 'Yesterday') return 'Yesterday';
    if (task.list === 'History') return 'History';
    return 'Today';
  }
  const createdTime = new Date(task.createdAt).getTime();
  if (!Number.isFinite(createdTime)) return 'Today';

  const now = new Date();
  const diffHours = (now.getTime() - createdTime) / (1000 * 60 * 60);

  const createdDay = new Date(createdTime);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfCreated = new Date(
    createdDay.getFullYear(),
    createdDay.getMonth(),
    createdDay.getDate()
  ).getTime();
  const dayDiff = Math.floor((startOfToday - startOfCreated) / (1000 * 60 * 60 * 24));

  if (dayDiff >= 2 || diffHours >= 48) return 'History';
  if (dayDiff === 1 || diffHours >= 24) return 'Yesterday';
  return 'Today';
}

export type User = {
  id: number;
  name: string;
  email: string;
};

type StoredUser = User & {
  password?: string;
  passwordHash?: string;
  passwordSalt?: string;
};

export type Priority = 'low' | 'medium' | 'high';

export type SubTask = {
  id: string;
  title: string;
  done: boolean;
};

export type Task = {
  id: number;
  userId: number;
  title: string;
  list: string;
  done: boolean;
  important: boolean;
  assignedToMe?: boolean;
  flagged?: boolean;
  dueDate?: string; // YYYY-MM-DD
  notes?: string;
  priority?: Priority;
  subtasks?: SubTask[];
  createdAt?: string;
};

function sanitizeUser(user: StoredUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

function formatApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    if (err.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection and try again.';
    }
    if (!err.response) {
      return 'Could not reach the server. Check that json-server is running on port 3000.';
    }
    const status = err.response.status;
    if (status === 400) return 'Invalid request. Please check your input.';
    if (status === 401 || status === 403) return 'Access denied. Please log in again.';
    if (status === 404) return 'The requested item was not found on the server.';
    if (status === 429) return 'Too many requests. Please wait a moment and try again.';
    if (status >= 500) return 'Server error occurred. Please try again shortly.';
  }
  return fallback;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

export function formatShortDate(iso?: string): string {
  if (!iso || !isValidISODate(iso)) return '';
  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);
  if (iso === today) return 'Today';
  if (iso === tomorrow) return 'Tomorrow';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getShortWeekday(isoOrTimestamp?: string): string {
  if (!isoOrTimestamp) return '';
  const dt = /^\d{4}-\d{2}-\d{2}$/.test(isoOrTimestamp)
    ? (() => {
        const [y, m, d] = isoOrTimestamp.split('-').map(Number);
        return new Date(y, m - 1, d);
      })()
    : new Date(isoOrTimestamp);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString('en-US', { weekday: 'short' });
}

export const signUp = createAsyncThunk<
  User,
  { name: string; email: string; password: string; rememberMe?: boolean },
  { rejectValue: string }
>('app/signUp', async (data, { rejectWithValue }) => {
  const nameCheck = validateName(data.name);
  if (!nameCheck.valid) return rejectWithValue(nameCheck.error!);

  const emailCheck = validateEmail(data.email);
  if (!emailCheck.valid) return rejectWithValue(emailCheck.error!);

  const passCheck = validatePassword(data.password, true);
  if (!passCheck.valid) return rejectWithValue(passCheck.error!);

  try {
    const existing = await api.get<StoredUser[]>('/users', {
      params: { email: emailCheck.value },
    });
    if (existing.data.length > 0) {
      return rejectWithValue('An account with this email already exists. Try logging in.');
    }

    const passwordSalt = generateSalt();
    const passwordHash = await hashPassword(passCheck.value, passwordSalt);

    const res = await api.post<StoredUser>('/users', {
      name: nameCheck.value,
      email: emailCheck.value,
      passwordHash,
      passwordSalt,
    });
    const safeUser = sanitizeUser(res.data);
    saveLastEmail(safeUser.email);
    if (data.rememberMe !== false) {
      saveSessionUser(safeUser);
    } else {
      clearSessionUser();
    }
    return safeUser;
  } catch (err) {
    return rejectWithValue(formatApiError(err, 'Could not create account. Please try again.'));
  }
});

export const login = createAsyncThunk<
  User,
  { email: string; password: string; rememberMe?: boolean },
  { rejectValue: string; state: { app: AppState } }
>('app/login', async (data, { rejectWithValue, getState }) => {
  const { lockoutUntil } = getState().app;
  if (lockoutUntil && Date.now() < lockoutUntil) {
    const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
    return rejectWithValue(`Too many failed attempts. Please wait ${remaining}s and try again.`);
  }

  const emailCheck = validateEmail(data.email);
  if (!emailCheck.valid) return rejectWithValue(emailCheck.error!);

  const passCheck = validatePassword(data.password, false);
  if (!passCheck.valid) return rejectWithValue(passCheck.error!);

  try {
    const res = await api.get<StoredUser[]>('/users', {
      params: { email: emailCheck.value },
    });
    const found = res.data[0];

    if (!found) {
      return rejectWithValue('Invalid email or password.');
    }

    if (found.passwordHash && found.passwordSalt) {
      const candidateHash = await hashPassword(passCheck.value, found.passwordSalt);
      if (!safeEqual(candidateHash, found.passwordHash)) {
        return rejectWithValue('Invalid email or password.');
      }
    } else if (found.password) {
      // Backward compatibility for legacy demo users created before hashing
      if (!safeEqual(found.password, passCheck.value)) {
        return rejectWithValue('Invalid email or password.');
      }
    } else {
      // Fail closed: never allow login when an account has no stored password credentials
      return rejectWithValue(
        'Unable to sign in to this account. Please create a new account.'
      );
    }

    const safeUser = sanitizeUser(found);
    saveLastEmail(safeUser.email);
    if (data.rememberMe !== false) {
      saveSessionUser(safeUser);
    } else {
      clearSessionUser();
    }
    return safeUser;
  } catch (err) {
    return rejectWithValue(formatApiError(err, 'Could not log in. Please try again.'));
  }
});

export const getTasks = createAsyncThunk<Task[], number, { rejectValue: string }>(
  'app/getTasks',
  async (userId, { rejectWithValue }) => {
    if (!Number.isFinite(userId)) {
      return rejectWithValue('Invalid user session. Please log in again.');
    }
    try {
      const res = await api.get<Task[]>('/tasks', { params: { userId } });
      // Defense in depth: ensure only tasks belonging to this user are loaded
      return res.data.filter((t) => t.userId === userId);
    } catch (err) {
      return rejectWithValue(formatApiError(err, 'Could not load tasks from server.'));
    }
  }
);

export const addTask = createAsyncThunk<Task, Omit<Task, 'id'>, { rejectValue: string }>(
  'app/addTask',
  async (task, { rejectWithValue }) => {
    if (PROTECTED_LISTS.includes(task.list)) {
      return rejectWithValue(`Cannot add tasks directly to "${task.list}".`);
    }
    const titleCheck = validateTaskTitle(task.title);
    if (!titleCheck.valid) return rejectWithValue(titleCheck.error!);

    if (task.dueDate && !isValidISODate(task.dueDate)) {
      return rejectWithValue('Invalid due date selected.');
    }

    const notesCheck = validateNotes(task.notes ?? '');
    if (!notesCheck.valid) return rejectWithValue(notesCheck.error!);

    try {
      const res = await api.post<Task>('/tasks', {
        ...task,
        title: titleCheck.value,
        notes: notesCheck.value,
        createdAt: task.createdAt ?? new Date().toISOString(),
        subtasks: task.subtasks ?? [],
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(formatApiError(err, 'Could not save task.'));
    }
  }
);

export const updateTask = createAsyncThunk<
  Task,
  Partial<Task> & { id: number },
  { rejectValue: string }
>('app/updateTask', async ({ id, ...changes }, { rejectWithValue }) => {
  const sanitizedChanges: Partial<Task> = { ...changes };

  if (typeof changes.title === 'string') {
    const check = validateTaskTitle(changes.title);
    if (!check.valid) return rejectWithValue(check.error!);
    sanitizedChanges.title = check.value;
  }

  if (typeof changes.notes === 'string') {
    const check = validateNotes(changes.notes);
    if (!check.valid) return rejectWithValue(check.error!);
    sanitizedChanges.notes = check.value;
  }

  if (changes.dueDate && changes.dueDate !== '' && !isValidISODate(changes.dueDate)) {
    return rejectWithValue('Invalid due date selected.');
  }

  try {
    const res = await api.patch<Task>(`/tasks/${id}`, sanitizedChanges);
    return res.data;
  } catch (err) {
    return rejectWithValue(formatApiError(err, 'Could not update task.'));
  }
});

export const deleteTask = createAsyncThunk<number, number, { rejectValue: string }>(
  'app/deleteTask',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/tasks/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(formatApiError(err, 'Could not delete task.'));
    }
  }
);

type AppState = {
  user: User | null;
  tasks: Task[];
  lists: string[];
  loading: boolean;
  error: string;
  failedLoginAttempts: number;
  lockoutUntil: number | null;
};

const initialState: AppState = {
  user: loadSessionUser(),
  tasks: [],
  lists: loadCustomLists(DEFAULT_CUSTOM_LISTS),
  loading: false,
  error: '',
  failedLoginAttempts: 0,
  lockoutUntil: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    logout: (state) => {
      clearSessionUser();
      state.user = null;
      state.tasks = [];
      state.error = '';
      state.loading = false;
    },
    addList: (state, action: PayloadAction<string>) => {
      const check = validateListName(action.payload, state.lists);
      if (check.valid) {
        state.lists.push(check.value);
        saveCustomLists(state.lists);
      }
    },
    deleteList: (state, action: PayloadAction<string>) => {
      if (PROTECTED_LISTS.includes(action.payload)) return;
      state.lists = state.lists.filter((l) => l !== action.payload);
      saveCustomLists(state.lists);
    },
    clearError: (state) => {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signUp.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.failedLoginAttempts = 0;
        state.lockoutUntil = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.failedLoginAttempts = 0;
        state.lockoutUntil = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        const msg =
          typeof action.payload === 'string'
            ? action.payload
            : 'Could not log in. Please try again.';
        state.error = msg;
        if (msg === 'Invalid email or password.') {
          state.failedLoginAttempts += 1;
          if (state.failedLoginAttempts >= LIMITS.MAX_LOGIN_ATTEMPTS) {
            state.lockoutUntil = Date.now() + LIMITS.LOCKOUT_MS;
            state.failedLoginAttempts = 0;
            state.error = `Too many failed attempts. Locked for ${LIMITS.LOCKOUT_MS / 1000} seconds.`;
          }
        }
      })
      .addCase(getTasks.fulfilled, (state, action) => {
        state.tasks = action.payload;
        state.loading = false;
      })
      .addCase(addTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload);
        state.loading = false;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) state.tasks[index] = action.payload;
        state.loading = false;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t.id !== action.payload);
        state.loading = false;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.error = '';
          state.loading = true;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected') && !action.type.startsWith('app/login/'),
        (state, action: PayloadAction<string | undefined>) => {
          state.loading = false;
          state.error =
            typeof action.payload === 'string'
              ? action.payload
              : 'Could not reach the server. Check that json-server is running.';
        }
      );
  },
});

export const { logout, addList, deleteList, clearError } = appSlice.actions;
export const store = configureStore({ reducer: { app: appSlice.reducer } });

export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>();
