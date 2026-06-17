import type { Category, DashboardStats, Group, InternalEvent, Notice, User, WhatsappSend } from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api';

type RequestOptions = RequestInit & { token?: string | null };

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.message ?? 'Nao foi possivel concluir a acao.', response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export interface AuthState {
  user: User;
  token: string;
}

export const api = {
  login: (email: string, password: string) =>
    request<AuthState>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  dashboard: (token: string) => request<DashboardStats>('/dashboard', { token }),
  categories: (token: string) => request<Category[]>('/categorias', { token }),
  groups: (token: string) => request<Group[]>('/grupos', { token }),
  notices: (token: string, query = '') => request<Notice[]>(`/avisos${query}`, { token }),
  events: (token: string, query = '') => request<InternalEvent[]>(`/eventos${query}`, { token }),
  whatsapp: (token: string) => request<WhatsappSend[]>('/whatsapp-envios', { token }),
  createNotice: (token: string, payload: FormData) =>
    request<Notice>('/avisos', { method: 'POST', body: payload, token }),
  createEvent: (token: string, payload: FormData) =>
    request<InternalEvent>('/eventos', { method: 'POST', body: payload, token }),
  sendNoticeNow: (token: string, id: number) =>
    request<WhatsappSend[]>(`/avisos/${id}/enviar-agora`, { method: 'POST', token }),
  resendWhatsapp: (token: string, id: number) =>
    request<WhatsappSend>(`/whatsapp-envios/${id}/reenviar`, { method: 'POST', token }),
  cancelEvent: (token: string, id: number) =>
    request<InternalEvent>(`/eventos/${id}/cancelar`, { method: 'POST', token }),
  confirmRead: (token: string, id: number) =>
    request<void>(`/avisos/${id}/confirmar-leitura`, { method: 'POST', token })
};
