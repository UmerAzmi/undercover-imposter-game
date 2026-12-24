import { useCallback, useEffect, useState } from 'react'

export type ColorMode = 'dark' | 'light'

const COLOR_MODE_STORAGE = 'imposter:colorMode'

export function useColorMode() {
  const [colorMode, setColorMode] = useState<ColorMode>(() => {
    try {
      return localStorage.getItem(COLOR_MODE_STORAGE) === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    const root = document.documentElement
    if (colorMode === 'light') {
      root.dataset.theme = 'light'
    } else {
      delete root.dataset.theme
    }
    try {
      localStorage.setItem(COLOR_MODE_STORAGE, colorMode)
    } catch {
      // Ignore storage errors in private browsing
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', colorMode === 'light' ? '#f7f4ef' : '#080b12')
    }
  }, [colorMode])

  const toggleColorMode = useCallback(
    (next: ColorMode, coords?: { x: number; y: number }) => {
      const root = document.documentElement
      const x = coords?.x ?? window.innerWidth * 0.85
      const y = coords?.y ?? 40
      const maxX = Math.max(x, window.innerWidth - x)
      const maxY = Math.max(y, window.innerHeight - y)
      const radius = Math.hypot(maxX, maxY)

      root.style.setProperty('--theme-x', `${x}px`)
      root.style.setProperty('--theme-y', `${y}px`)
      root.style.setProperty('--theme-r', `${radius}px`)

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const startVT = (
        document as Document & {
          startViewTransition?: (cb: () => void) => { finished: Promise<void> }
        }
      ).startViewTransition

      if (!reduced && typeof startVT === 'function') {
        root.dataset.themeTransition = 'true'
        const transition = startVT.call(document, () => {
          setColorMode(next)
        })
        transition.finished.finally(() => {
          delete root.dataset.themeTransition
        })
      } else {
        setColorMode(next)
      }
    },
    [],
  )

  return { colorMode, setColorMode, toggleColorMode }
}
