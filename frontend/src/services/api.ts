export type Role =
  | 'customer'
  | 'employee'
  | 'manager'
  | 'admin';

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: Role;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterData {
  full_name: string;
  email: string;
  phone: string;
  password: string;
}

const API_URL = '/api';

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {

  const headers = new Headers(options.headers);

  headers.set('Content-Type', 'application/json');

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Request failed. Please check your details.'
    );
  }

  return data as T;
}

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export function register(data: RegisterData) {
  return apiRequest<User>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function getProfile(token: string) {
  return apiRequest<User>('/auth/me', {}, token);
}
