export function getAdminApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem('admin_api_base_url');
    if (cached) return cached;
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
}

/**
 * Robust fetch wrapper with automatic port fallback between 8000, 8001, and 127.0.0.1.
 * Prevents "Failed to fetch" when `php artisan serve` binds to port 8000 or 8001.
 */
export async function fetchAdminApi(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const currentBase = getAdminApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  // Build ordered list of candidate URLs
  const candidateUrls: string[] = [
    currentBase,
    'http://localhost:8000',
    'http://127.0.0.1:8000',
    'http://localhost:8001',
    'http://127.0.0.1:8001',
  ];

  let lastError: any = null;

  for (const base of candidateUrls) {
    try {
      const cleanBase = base.replace(/\/+$/, '');
      const res = await fetch(`${cleanBase}${cleanEndpoint}`, options);
      // If we got a response from the server, remember this active port
      if (typeof window !== 'undefined') {
        localStorage.setItem('admin_api_base_url', cleanBase);
      }
      return res;
    } catch (err: any) {
      lastError = err;
      // Network failure / port not listening: try next candidate URL
      continue;
    }
  }

  throw lastError || new Error('Server connection failed. Could not reach backend.');
}
