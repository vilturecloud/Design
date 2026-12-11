import {
  useEffect,
  useState,
} from 'react'

import type { ReactNode } from 'react'

import { ThemeContext } from './ThemeContext'
import type { Theme } from './ThemeContext'

const STORAGE_KEY = 'jati-theme'

function getInitialTheme(): Theme {
  const savedTheme =
    localStorage.getItem(STORAGE_KEY)

  if (
    savedTheme === 'light' ||
    savedTheme === 'dark'
  ) {
    return savedTheme
  }

  return 'dark'
}

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const [theme, setTheme] =
    useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme

    localStorage.setItem(STORAGE_KEY, theme)

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        theme === 'dark'
          ? '#0b0b0b'
          : '#f7f7f7'
      )
  }, [theme])

  function toggleTheme() {
    setTheme((previous) =>
      previous === 'dark' ? 'light' : 'dark'
    )
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}