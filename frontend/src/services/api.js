import axios from 'axios';

const CACHE_PREFIX = 'api_cache_';
const DEFAULT_TTL = 60000; // 1 minuto

function cacheKey(url) {
  return CACHE_PREFIX + btoa(url);
}

function getCache(url) {
  try {
    const raw = sessionStorage.getItem(cacheKey(url));
    if (!raw) return null;
    const { data, expires } = JSON.parse(raw);
    if (Date.now() > expires) {
      sessionStorage.removeItem(cacheKey(url));
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function setCache(url, data, ttl = DEFAULT_TTL) {
  try {
    sessionStorage.setItem(cacheKey(url), JSON.stringify({ data, expires: Date.now() + ttl }));
  } catch {
    // sessionStorage lleno, ignorar
  }
}

export function invalidateCache(pattern) {
  const keys = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const k = sessionStorage.key(i);
    if (k.startsWith(CACHE_PREFIX) && (!pattern || k.includes(pattern))) {
      keys.push(k);
    }
  }
  keys.forEach(k => sessionStorage.removeItem(k));
}

const api = axios.create({ baseURL: '/api' });

// Inyectar token JWT en cada petición
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de respuesta: cachear GET, invalidar en mutaciones
api.interceptors.response.use(
  res => {
    const config = res.config;
    if (config.method === 'get') {
      const url = config.baseURL ? config.url.replace(config.baseURL, '') : config.url;
      setCache(url, res.data, config.cacheTTL);
    }
    return res;
  },
  err => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Wrapper para GET con cache
const originalGet = api.get.bind(api);
api.get = async (url, config = {}) => {
  const cached = getCache(url);
  if (cached && !config.forceRefresh) {
    return { data: cached, cached: true };
  }
  return originalGet(url, config);
};

export const download = async (url, filename) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${url}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Error al descargar');
  const blob = await res.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

export default api;
