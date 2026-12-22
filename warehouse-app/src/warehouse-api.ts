import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const WAREHOUSE_API_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3003/api/v1'
).replace(/\/+$/, '');

const TOKEN_KEY = 'warehouse_admin_access_token';

type LoginResult = {
  user: { id: string; email: string; displayName: string; role: string };
  accessToken?: string;
};

async function savedToken() {
  return Platform.OS === 'web' ? null : SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveWarehouseToken(token: string) {
  if (Platform.OS !== 'web') await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearWarehouseToken() {
  if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function warehouseRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = await savedToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (Platform.OS !== 'web') headers.set('x-native-client', 'expo');
  if (init.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(`${WAREHOUSE_API_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });
  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error('The server returned an invalid response.');
    }
  }
  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload !== null && 'message' in payload
        ? (payload as { message: string | string[] }).message
        : 'The API request failed.';
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }
  return payload as T;
}

export async function warehouseLogin(email: string, password: string) {
  const result = await warehouseRequest<LoginResult>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (Platform.OS !== 'web') {
    if (!result.accessToken) throw new Error('The server did not return a secure staff session.');
    await saveWarehouseToken(result.accessToken);
  }
  return result.user;
}

export function warehouseGet<T>(path: string) {
  return warehouseRequest<T>(path);
}
