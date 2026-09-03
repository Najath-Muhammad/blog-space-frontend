const API_URL = 'http://localhost:5000/api';

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  options.credentials = 'include';
  options.headers = {
    ...(options.headers as any)?.['Content-Type'] !== undefined ? {} : { 'Content-Type': 'application/json' },
    ...options.headers,
  };

  // If Content-Type is explicitly set to undefined (e.g. for FormData), delete it
  if ((options.headers as any)['Content-Type'] === undefined) {
    delete (options.headers as any)['Content-Type'];
  }

  let response = await fetch(`${API_URL}${endpoint}`, options);

  // Handle 401 (Unauthorized) and attempt refresh
  if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/refresh') {
    const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });

    if (refreshResponse.ok) {
      // Retry original request
      response = await fetch(`${API_URL}${endpoint}`, options);
    }
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'API request failed');
  }

  return data;
};
