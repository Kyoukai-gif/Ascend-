interface ApiError {
  error: string;
}

/** Appel API central : cookies de session inclus, erreurs normalisées. */
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  });
  const data = (await res.json().catch(() => ({}))) as T & Partial<ApiError>;
  if (!res.ok) {
    throw new Error(data.error ?? `Erreur ${res.status}`);
  }
  return data;
}
