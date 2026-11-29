export const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// There are no accounts: the server mints an anonymous identity (a signed JWT) per browser.
// The token authorises uploads, revoking, and the live alert socket, so alerts reach only the browser that sent the file.
const TOKEN_KEY = 'vv-token'

function readToken() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return null
    const { exp } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return exp * 1000 - Date.now() > 60_000 ? token : null // refresh when under a minute left
  } catch {
    return null
  }
}

let pending = null

export async function getToken() {
  const existing = readToken()
  if (existing) return existing
  pending ??= fetch(`${API}/api/auth/session`, { method: 'POST' })
    .then(res => {
      if (!res.ok) throw new Error('session failed')
      return res.json()
    })
    .then(({ token }) => {
      try { localStorage.setItem(TOKEN_KEY, token) } catch { /* private mode: token lives for this call only */ }
      return token
    })
    .finally(() => { pending = null })
  return pending
}

export async function authHeaders() {
  return { Authorization: `Bearer ${await getToken()}` }
}

export function formatBytes(n) {
  if (n < 1024) return n + ' B'
  if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB'
  return (n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0) + ' MB'
}

export const MAX_BYTES = 100 * 1024 * 1024
