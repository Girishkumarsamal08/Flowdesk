/**
 * Resolves the backend API base URL for both Vercel Services and standalone local dev.
 *
 * - Server runtime (SSR / Route Handlers): uses the Vercel Service binding `BACKEND_URL`
 *   when present, falling back to `NEXT_PUBLIC_API_URL` or `http://localhost:5001`.
 * - Browser runtime: uses `NEXT_PUBLIC_API_URL` if explicitly set (e.g. standalone local dev),
 *   otherwise returns `""` so requests use same-origin `/api/*` paths routed by `vercel.json`.
 */
export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    const bindingUrl = process.env.BACKEND_URL?.trim();
    if (bindingUrl) {
      return bindingUrl.replace(/\/+$/, '');
    }

    const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
    if (configuredUrl) {
      return configuredUrl.replace(/\/+$/, '');
    }

    return 'http://localhost:5001';
  }

  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  return '';
}

export function apiUrl(path: string): string {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
