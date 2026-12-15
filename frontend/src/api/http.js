import { session } from './session.js';

export const LOGOUT_EVENT = 'visitflow:logout';

export class ApiError extends Error {
  constructor(message, fields = {}) {
    super(message);
    this.fields = fields;
  }
}

export function toQuery(params = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value));
  return query.toString() ? `?${query}` : '';
}

export async function request(path, { method = 'GET', body } = {}) {
  const current = session.get();
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(current && { Authorization: `Bearer ${current.token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Token ditolak server: bersihkan sesi dan kembalikan pengguna ke halaman login.
    if (response.status === 401 && current) {
      session.clear();
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    throw new ApiError(data.error?.message || 'Terjadi kesalahan.', data.error?.fields);
  }
  return data;
}
