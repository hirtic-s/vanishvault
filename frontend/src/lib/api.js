export const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// There are no accounts: each browser gets its own sender id, so alerts reach only the browser that sent the file.
export function getSenderId() {
  try {
    let id = localStorage.getItem('vv-sender')
    if (!id) {
      id = 'vv-' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('')
      localStorage.setItem('vv-sender', id)
    }
    return id
  } catch {
    return 'vv-anonymous'
  }
}

export function formatBytes(n) {
  if (n < 1024) return n + ' B'
  if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB'
  return (n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0) + ' MB'
}

export const MAX_BYTES = 100 * 1024 * 1024
