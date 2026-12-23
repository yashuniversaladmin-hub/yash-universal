import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const CUSTOMER_API_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3003/api/v1'
).replace(/\/+$/, '');

const TOKEN_KEY = 'customer_access_token';

export class CustomerApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'CustomerApiError';
  }
}

export async function savedCustomerToken() {
  return Platform.OS === 'web' ? null : SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveCustomerToken(token: string) {
  if (Platform.OS !== 'web') await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearCustomerToken() {
  if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function customerRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = await savedCustomerToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (Platform.OS !== 'web') headers.set('x-native-client', 'expo');
  if (init.body) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`${CUSTOMER_API_URL}${path}`, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new CustomerApiError(
      'Unable to reach the API. Check that the backend is running and EXPO_PUBLIC_API_URL is reachable from this device.',
      0,
    );
  }
  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new CustomerApiError('The server returned an invalid response.', response.status);
    }
  }
  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload !== null && 'message' in payload
        ? (payload as { message: string | string[] }).message
        : 'The API request failed.';
    throw new CustomerApiError(Array.isArray(message) ? message.join(', ') : message, response.status);
  }
  return payload as T;
}

export function customerGet<T>(path: string) {
  return customerRequest<T>(path);
}

export function customerPost<T>(path: string, data: unknown) {
  return customerRequest<T>(path, { method: 'POST', body: JSON.stringify(data) });
}

export function resolveCustomerMediaUrl(imageUrl?: string | null): string | undefined {
  if (!imageUrl) return undefined;
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  const origin = CUSTOMER_API_URL.replace(/\/api\/v1\/?$/, '');
  return `${origin}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}
