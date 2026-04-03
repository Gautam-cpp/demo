// API client for connecting to the backend
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function uploadFile(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.detail || data?.message || `Upload failed (${res.status})`);
  return data;
}

export async function chatQuery(query) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.detail || `Query failed (${res.status})`);
  return data;
}
