import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, FoodItem, OrderRecord, ToastMessage, User } from '../types';

type FoodState = {
  selectedCategoryId: string;
  favorites: string[];
  cart: CartItem[];
  orderHistory: OrderRecord[];
  registeredUsers: User[];
  user: User | null;
  rememberMe: boolean;
  authMode: 'signup' | 'login';
  toast: ToastMessage | null;
};

const initialState: FoodState = {
  selectedCategoryId: '1',
  favorites: [],
  cart: [],
  orderHistory: [],
  registeredUsers: [],
  user: null,
  rememberMe: true,
  authMode: 'signup',
  toast: null,
};

const foodSlice = createSlice({
  name: 'food',
  initialState,
  reducers: {
    setCategory(state, action: PayloadAction<string>) {
      state.selectedCategoryId = action.payload;
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter((item) => item !== id);
      } else {
        state.favorites.push(id);
      }
    },
    toggleCartItem(state, action: PayloadAction<FoodItem>) {
      const item = action.payload;
      const exists = state.cart.some((entry) => entry.id === item.id);
      if (exists) {
        state.cart = state.cart.filter((entry) => entry.id !== item.id);
      } else {
        state.cart.push({ ...item, qty: 1 });
      }
    },
    addToCart(state, action: PayloadAction<FoodItem>) {
      const item = action.payload;
      const existing = state.cart.find((entry) => entry.id === item.id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.cart.push({ ...item, qty: 1 });
      }
    },
    updateQty(state, action: PayloadAction<{ id: string; delta: number }>) {
      const entry = state.cart.find((item) => item.id === action.payload.id);
      if (!entry) return;
      entry.qty += action.payload.delta;
      if (entry.qty <= 0) {
        state.cart = state.cart.filter((item) => item.id !== action.payload.id);
      }
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.cart = state.cart.filter((item) => item.id !== action.payload);
    },
    clearCart(state) {
      state.cart = [];
    },
    placeOrder(
      state,
      action: PayloadAction<{ userEmail: string; total: number }>
    ) {
      if (state.cart.length === 0) return;
      state.orderHistory.unshift({
        id: String(Date.now()),
        userEmail: action.payload.userEmail,
        items: state.cart.map((entry) => ({ ...entry })),
        total: action.payload.total,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      });
      state.cart = [];
    },
    registerUser(state, action: PayloadAction<User>) {
      const exists = state.registeredUsers.some(
        (u) => u.email.toLowerCase() === action.payload.email.toLowerCase()
      );
      if (!exists) {
        state.registeredUsers.push(action.payload);
      }
      state.user = action.payload;
    },
    setUser(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
    },
    updateAvatar(state, action: PayloadAction<string | undefined>) {
      if (!state.user) return;
      state.user.avatar = action.payload;
      const found = state.registeredUsers.find(
        (u) => u.email.toLowerCase() === state.user?.email.toLowerCase()
      );
      if (found) {
        found.avatar = action.payload;
      }
    },
    logout(state) {
      state.user = null;
    },
    setAuthMode(state, action: PayloadAction<'signup' | 'login'>) {
      state.authMode = action.payload;
    },
    setRememberMe(state, action: PayloadAction<boolean>) {
      state.rememberMe = action.payload;
    },
    hydrateState(
      state,
      action: PayloadAction<
        Partial<
          Pick<
            FoodState,
            | 'registeredUsers'
            | 'user'
            | 'rememberMe'
            | 'orderHistory'
            | 'favorites'
            | 'cart'
            | 'authMode'
          >
        >
      >
    ) {
      if (action.payload.registeredUsers) {
        state.registeredUsers = action.payload.registeredUsers;
      }
      if (action.payload.rememberMe !== undefined) {
        state.rememberMe = action.payload.rememberMe;
      }
      if (action.payload.user !== undefined) {
        state.user = action.payload.user;
      }
      if (action.payload.orderHistory) {
        state.orderHistory = action.payload.orderHistory;
      }
      if (action.payload.favorites) {
        state.favorites = action.payload.favorites;
      }
      if (action.payload.cart) {
        state.cart = action.payload.cart;
      }
      if (action.payload.authMode) {
        state.authMode = action.payload.authMode;
      }
    },
    showToast(state, action: PayloadAction<ToastMessage>) {
      state.toast = action.payload;
    },
    hideToast(state) {
      state.toast = null;
    },
  },
});

export const {
  setCategory,
  toggleFavorite,
  toggleCartItem,
  addToCart,
  updateQty,
  removeFromCart,
  clearCart,
  placeOrder,
  registerUser,
  setUser,
  updateAvatar,
  logout,
  setAuthMode,
  setRememberMe,
  hydrateState,
  showToast,
  hideToast,
} = foodSlice.actions;

export default foodSlice.reducer;
