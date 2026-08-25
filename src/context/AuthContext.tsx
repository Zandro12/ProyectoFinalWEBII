import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { LoginInput, User } from '../models'
import { AuthService } from '../services/AuthService'
import { FavoritesService } from '../services/FavoritesService'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'
import { setUnauthorizedHandler } from '../services/httpClient'
import { AuthContext, type AuthContextValue } from './auth-context'

interface AuthSession {
  token: string
  user: User
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [session, setSession] = useState<AuthSession | null>(() =>
    CacheService.read<AuthSession>(CACHE_KEYS.AUTH),
  )

  const logout = useCallback(() => {
    CacheService.remove(CACHE_KEYS.AUTH)
    CacheService.remove(CACHE_KEYS.FAVORITES)
    setSession(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      CacheService.remove(CACHE_KEYS.AUTH)
      setSession(null)
      navigate('/login', { replace: true })
    })
    return () => setUnauthorizedHandler(null)
  }, [navigate])

  const login = useCallback(async (input: LoginInput) => {
    const { token, user } = await AuthService.login(input)
    const nextSession: AuthSession = { token, user }
    CacheService.write(CACHE_KEYS.AUTH, nextSession)
    setSession(nextSession)

    try {
      const { favorites } = await FavoritesService.listIds(token)
      CacheService.write(CACHE_KEYS.FAVORITES, favorites)
    } catch {
      // Si falla, el estado de favoritos se sincroniza igual la primera
      // vez que el usuario interactue con un corazon.
    }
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
