import { useEffect } from 'react'
import { useAppStore, selectTheme } from '../store/useAppStore'

export function useTheme() {
  const theme = useAppStore(selectTheme)
  const setTheme = useAppStore((s) => s.setTheme)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  const toggle = () => setTheme(theme === 'dark' ? 'light' : 'dark')

  return { theme, toggle }
}
