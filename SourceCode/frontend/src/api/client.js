import { auth } from '../firebase';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

/** Error thrown for non-2xx responses; carries the backend's ErrorResponse fields. */
export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || `Request failed (${status})`);
    this.status = status;
    this.fieldErrors = body?.fieldErrors || {};
  }
}

/**
 * Calls the backend. If a user is logged in, the Firebase ID token is sent as
 * "Authorization: Bearer <token>" (the SDK refreshes it automatically when it expires).
 */
async function request(method, path, body) {
  const headers = {};
  const user = auth.currentUser;
  if (user) {
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }
  const isForm = body instanceof FormData;
  // for FormData the browser sets "multipart/form-data" with its boundary itself
  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined || isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { message: 'Cannot reach the server. Is the backend running?' });
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new ApiError(response.status, data);
  }
  return data;
}

/** Full address of a backend path such as "/api/products/5/image"; other URLs are returned unchanged. */
export function apiUrl(path) {
  return path?.startsWith('/') ? BASE_URL + path : path;
}

/** Builds "?a=1&b=2", skipping empty values. */
export function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body ?? {}),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
  /** Sends one file as multipart form data (field "file"). */
  upload: (path, file) => {
    const form = new FormData();
    form.append('file', file);
    return request('PUT', path, form);
  },
};
