const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiClientError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string | null; isFormData?: boolean } = {}
): Promise<T> {
  const { token, isFormData, headers, ...rest } = options;
  const storedToken = token ?? localStorage.getItem('gf_token');

  const reqHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  };

  if (!isFormData && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  if (storedToken) {
    reqHeaders['Authorization'] = `Bearer ${storedToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: reqHeaders,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiClientError(res.status, data.message || 'Request failed', data.details);
  }
  return data as T;
}

