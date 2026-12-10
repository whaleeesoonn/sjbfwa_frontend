const SESSION_KEY = 'sjbfwa_session'
const VALID_ROLES = ['admin', 'user']

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null

    const session = JSON.parse(raw)
    const validRole = session && typeof session === 'object' && VALID_ROLES.includes(session.role)
    const hasToken = Boolean(session?.access_token)

    if (!validRole || !hasToken) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }

    return session
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function saveSession(session) {
  if (!session || typeof session !== 'object' || !VALID_ROLES.includes(session.role)) {
    return false
  }

  if (session.role === 'admin' && !session.access_token) {
    return false
  }

  if (session.role === 'user' && !session.access_token) {
    return false
  }

  const safeSession = {
    role: session.role,
    email: typeof session.email === 'string' ? session.email : '',
    memberId: typeof session.memberId === 'string' ? session.memberId : '',
    name:
      typeof session.name === 'string' && session.name.trim()
        ? session.name.trim()
        : session.role === 'admin'
          ? 'Admin Officer'
          : 'Member User',
    access_token: typeof session.access_token === 'string' ? session.access_token : null,
    loginAt: new Date().toISOString(),
  }

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeSession))
    return true
  } catch {
    return false
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    /* empty */
  }
}
