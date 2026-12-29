import axios from 'axios';
import { OrderRecord, User } from '../types';

const BASE_URL = 'http://localhost:3001';
const JSON_PLACEHOLDER_URL = 'https://jsonplaceholder.typicode.com/users';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 4000,
});

export const fetchFeaturedUser = async (): Promise<User | null> => {
  try {
    const res = await axios.get<User[]>(JSON_PLACEHOLDER_URL, { timeout: 5000 });
    return res.data?.[0] ?? null;
  } catch {
    return null;
  }
};

export const fetchUsersFromDb = async (): Promise<User[] | null> => {
  try {
    const res = await client.get<User[]>('/users');
    return res.data;
  } catch {
    return null;
  }
};

export const createUserInDb = async (user: User): Promise<void> => {
  try {
    const existing = await client.get<Array<User & { id: number }>>(
      `/users?email=${encodeURIComponent(user.email)}`
    );
    if (existing.data.length === 0) {
      await client.post('/users', user);
    }
  } catch {
    // ignore if json-server is offline
  }
};

export const updateUserAvatarInDb = async (
  email: string,
  avatar: string | undefined
): Promise<void> => {
  try {
    const res = await client.get<Array<User & { id: number }>>(
      `/users?email=${encodeURIComponent(email)}`
    );
    const target = res.data[0];
    if (target) {
      await client.patch(`/users/${target.id}`, { avatar: avatar ?? null });
    }
  } catch {
    // ignore if json-server is offline
  }
};

export const fetchOrdersFromDb = async (): Promise<OrderRecord[] | null> => {
  try {
    const res = await client.get<OrderRecord[]>('/orders');
    return res.data;
  } catch {
    return null;
  }
};

export const createOrderInDb = async (order: OrderRecord): Promise<void> => {
  try {
    await client.post('/orders', order);
  } catch {
    // ignore if json-server is offline
  }
};
