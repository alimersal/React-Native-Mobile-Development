import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem, OrderRecord, User } from '../types';

const STORAGE_KEY = 'food_delivery_state';

export type PersistedData = {
  registeredUsers: User[];
  user: User | null;
  rememberMe: boolean;
  orderHistory: OrderRecord[];
  favorites: string[];
  cart: CartItem[];
  authMode: 'signup' | 'login';
};

export const loadSavedState = async (): Promise<Partial<PersistedData> | null> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const loadNavState = async () => {
  try {
    const raw = await AsyncStorage.getItem('food_delivery_nav');
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

export const saveNavState = async (state: unknown) => {
  try {
    await AsyncStorage.setItem('food_delivery_nav', JSON.stringify(state));
  } catch {
    // ignore storage write errors
  }
};

export const saveState = async (data: PersistedData) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Retry without large inline avatar data if storage quota is exceeded
    try {
      const slim: PersistedData = {
        ...data,
        user: data.user ? { ...data.user, avatar: undefined } : null,
        registeredUsers: data.registeredUsers.map((u) => ({
          ...u,
          avatar: undefined,
        })),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {
      // ignore storage write errors
    }
  }
};
