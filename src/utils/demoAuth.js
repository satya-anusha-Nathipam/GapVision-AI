/**
 * Demo Auth Fallback
 * ------------------
 * LocalStorage-based mock authentication for development/demo use.
 * Mirrors the Firebase Auth API so components don't need to change.
 */

const STORAGE_KEY = 'demo_auth_users'
const SESSION_KEY = 'demo_auth_session'

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

// --- Mock Firebase Auth compatible API ---

class DemoUser {
  constructor(email, displayName, uid) {
    this.email = email
    this.displayName = displayName || email.split('@')[0]
    this.uid = uid || 'demo_' + Math.random().toString(36).slice(2, 11)
    this.photoURL = null
    this.emailVerified = true
    this.isAnonymous = false
    this.metadata = { creationTime: Date.now(), lastSignInTime: Date.now() }
    this.providerData = []
    this.refreshToken = 'demo-refresh-token'
    this.tenantId = null
  }

  delete() { return Promise.resolve() }
  getIdToken() { return Promise.resolve('demo-id-token') }
  getIdTokenResult() { return Promise.resolve({ token: 'demo-id-token', claims: {}, authTime: new Date().toISOString(), issuedAtTime: new Date().toISOString(), expirationTime: new Date(Date.now() + 3600000).toISOString(), signInProvider: 'password' }) }
  reload() { return Promise.resolve() }
  toJSON() { return { uid: this.uid, email: this.email, displayName: this.displayName } }
}

const callbacks = new Set()

function notify(user) {
  callbacks.forEach(cb => {
    try { cb(user || null) } catch (e) { console.error(e) }
  })
}

export const demoAuth = {
  currentUser: getSession() || null,

  onAuthStateChanged(_, callback) {
    const session = getSession()
    this.currentUser = session
    setTimeout(() => callback(session ? new DemoUser(session.email, session.displayName, session.uid) : null), 0)
    callbacks.add(callback)
    return () => callbacks.delete(callback)
  },

  async createUserWithEmailAndPassword(_, email, password) {
    const users = getUsers()
    if (users[email]) {
      const err = new Error('auth/email-already-in-use')
      err.code = 'auth/email-already-in-use'
      throw err
    }
    const user = new DemoUser(email, email.split('@')[0])
    users[email] = { password, ...user.toJSON() }
    saveUsers(users)
    saveSession({ email, displayName: user.displayName, uid: user.uid })
    const demoUser = new DemoUser(email, user.displayName, user.uid)
    this.currentUser = demoUser
    notify(demoUser)
    return { user: demoUser }
  },

  async signInWithEmailAndPassword(_, email, password) {
    const users = getUsers()
    if (!users[email] || users[email].password !== password) {
      const err = new Error('auth/wrong-password')
      err.code = 'auth/wrong-password'
      throw err
    }
    const session = { email, displayName: users[email].displayName, uid: users[email].uid }
    saveSession(session)
    const demoUser = new DemoUser(email, session.displayName, session.uid)
    this.currentUser = demoUser
    notify(demoUser)
    return { user: demoUser }
  },

  async signOut() {
    clearSession()
    this.currentUser = null
    notify(null)
  },

  async updateProfile(user, profile) {
    if (profile.displayName) {
      user.displayName = profile.displayName
      const users = getUsers()
      if (users[user.email]) {
        users[user.email].displayName = profile.displayName
        saveUsers(users)
      }
      const session = getSession()
      if (session) {
        session.displayName = profile.displayName
        saveSession(session)
      }
    }
    return Promise.resolve()
  }
}
