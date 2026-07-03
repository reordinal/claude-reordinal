/**
 * Minimal HTTP client for the Reordinal plugin API (`/api/v1`).
 *
 * Auth is the org API key on the `X-API-Key` header. The org (and the key's
 * team/job scope) is resolved server-side from the key — the plugin never needs
 * an org id. Every response uses Reordinal's `{ status, data, error }` envelope:
 * `{ status: 'success', data }` on success, `{ status: 'fail', error:{code,message} }`
 * on failure.
 */

interface ApiResponse<T> {
  status?: 'success' | 'fail';
  data?: T;
  error?: { code: string; message: string };
}

async function request<T>(
  apiKey: string,
  apiUrl: string,
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const url = `${apiUrl}${path}`;

  const response = await fetch(url, {
    method,
    headers: {
      'X-API-Key': apiKey,
      'Content-Type': 'application/json',
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  return unwrap<T>(response);
}

async function unwrap<T>(response: Response): Promise<T> {
  let json: ApiResponse<T>;
  try {
    json = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error(`API returned non-JSON response: HTTP ${response.status} ${response.statusText}`);
  }

  // Reordinal signals failure with status:'fail' (or a present error), not just
  // a non-2xx — branch on all three.
  if (!response.ok || json.status === 'fail' || json.error) {
    const message = json.error?.message || `HTTP ${response.status}: ${response.statusText}`;
    const code = json.error?.code;
    throw new Error(code ? `${message} (${code})` : message);
  }

  return json.data as T;
}

export function createApiClient(apiKey: string, apiUrl: string) {
  return {
    get: <T>(path: string) => request<T>(apiKey, apiUrl, 'GET', path),
    post: <T>(path: string, body?: unknown) => request<T>(apiKey, apiUrl, 'POST', path, body),
    patch: <T>(path: string, body?: unknown) => request<T>(apiKey, apiUrl, 'PATCH', path, body),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
