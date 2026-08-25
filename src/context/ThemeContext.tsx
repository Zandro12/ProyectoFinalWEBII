import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CacheService } from '../services/CacheService'
import { CACHE_KEYS } from '../services/cacheKeys'
import { ThemeContext, type Theme } from './theme-context'

function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function readInitialTheme(): Theme {
  const cached = CacheService.read<Theme>(CACHE_KEYS.THEME)
  if (cached === 'light' || cached === 'dark') return cached
  return systemPrefersDark() ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    CacheService.write(CACHE_KEYS.THEME, theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  const value = useMemo<{ theme: Theme; toggleTheme: () => void }>(
    () => ({ theme, toggleTheme }),
    [theme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
