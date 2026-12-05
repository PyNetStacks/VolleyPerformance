import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { auth, profiles, isSupabaseConfigured } from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadProfile = useCallback(async (u) => {
    if (!u) { setProfile(null); return null }
    const p = await profiles.ensure(u)
    setProfile(p)
    return p
  }, [])

  const refresh = useCallback(async () => {
    try {
      const s = await auth.getSession()
      setUser(s?.user || null)
      await loadProfile(s?.user)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [loadProfile])

  useEffect(() => {
    refresh()
    const off = auth.onChange(async (s) => {
      setUser(s?.user || null)
      await loadProfile(s?.user)
      setLoading(false)
    })
    return off
  }, [refresh, loadProfile])

  const value = useMemo(() => ({
    user, profile, loading, error,
    isDemo: !isSupabaseConfigured,
    async signIn(email, password) {
      const r = await auth.signIn(email, password)
      const s = await auth.getSession()
      setUser(s?.user || r.user)
      await loadProfile(s?.user || r.user)
      return r
    },
    async signUp(data) {
      return auth.signUp(data)
    },
    async signOut() {
      await auth.signOut()
      setUser(null); setProfile(null)
    },
    async reload() { await refresh() },
    setProfile
  }), [user, profile, loading, error, refresh, loadProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de AuthProvider')
  return ctx
}
