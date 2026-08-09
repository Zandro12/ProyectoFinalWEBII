import { useCallback, useMemo, useState, type ReactNode } from 'react'
import type { LoginInput, User } from '../models'
import { AuthService } from '../services/AuthService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'
import { AuthContext, type AuthContextValue } from './auth-context'

interface AuthSession {
  token: string
  user: User
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    CacheService.read<AuthSession>(CACHE_KEYS.AUTH),
  )

  const logout = useCallback(() => {
    CacheService.remove(CACHE_KEYS.AUTH)
    setSession(null)
  }, [])

  const login = useCallback(async (input: LoginInput) => {
    const { token, user } = await AuthService.login(input)
    const nextSession: AuthSession = { token, user }
    CacheService.write(CACHE_KEYS.AUTH, nextSession)
    setSession(nextSession)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: session !== null,
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
