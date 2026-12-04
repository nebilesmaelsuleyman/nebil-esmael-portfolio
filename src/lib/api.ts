export const PRODUCTION_API_URL = 'https://nebil-esmael-portfolio.onrender.com';

export const getApiBaseUrl = (): string => {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');

  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return PRODUCTION_API_URL;
  }

  return 'http://localhost:5000';
};

export const normalizeAssetUrl = (url: string | null | undefined): string | undefined => {
  if (!url) return undefined;
  if (url.startsWith('data:')) return url;

  if (/^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        if (parsed.pathname.startsWith('/uploads/')) {
          return `${getApiBaseUrl()}${parsed.pathname}`;
        }
      }
      return url;
    } catch {
      return url;
    }
  }

  if (url.startsWith('/uploads/')) return `${getApiBaseUrl()}${url}`;
  return url;
};
