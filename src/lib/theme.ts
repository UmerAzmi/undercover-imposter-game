import type { ThemeColor } from '../game/types'
import type { ColorMode } from './useColorMode'

export type ThemeDef = {
  id: ThemeColor
  label: string
  hex: string
  rgb: string
  lightHex?: string
  lightRgb?: string
}

export const THEMES: ThemeDef[] = [
  { id: 'crimson', label: 'Crimson', hex: '#f43f5e', rgb: '244 63 94', lightHex: '#e11d48', lightRgb: '225 29 72' },
  { id: 'emerald', label: 'Emerald', hex: '#10b981', rgb: '16 185 129', lightHex: '#059669', lightRgb: '5 150 105' },
  { id: 'cyan', label: 'Cyan', hex: '#06b6d4', rgb: '6 182 212', lightHex: '#0891b2', lightRgb: '8 145 178' },
  { id: 'violet', label: 'Violet', hex: '#8b5cf6', rgb: '139 92 246', lightHex: '#7c3aed', lightRgb: '124 58 237' },
  { id: 'amber', label: 'Amber', hex: '#f59e0b', rgb: '245 158 11', lightHex: '#d97706', lightRgb: '217 119 6' },
]

const LEGACY_THEMES: Record<string, ThemeDef> = {
  rose: { id: 'rose', label: 'Rose', hex: '#ff5577', rgb: '255 85 119', lightHex: '#e11d48', lightRgb: '225 29 72' },
  neon: { id: 'neon', label: 'Neon', hex: '#10b981', rgb: '16 185 129', lightHex: '#059669', lightRgb: '5 150 105' },
  blue: { id: 'blue', label: 'Sky', hex: '#0ea5e9', rgb: '14 165 233', lightHex: '#0284c7', lightRgb: '2 132 199' },
  purple: { id: 'purple', label: 'Violet', hex: '#a855f7', rgb: '168 85 247', lightHex: '#9333ea', lightRgb: '147 51 234' },
}

export function applyTheme(theme: ThemeColor, colorMode: ColorMode = 'dark') {
  if (typeof document === 'undefined') return
  const found = THEMES.find((t) => t.id === theme) ?? LEGACY_THEMES[theme] ?? THEMES[0]
  const hex = colorMode === 'light' && found.lightHex ? found.lightHex : found.hex
  const rgb = colorMode === 'light' && found.lightRgb ? found.lightRgb : found.rgb
  document.documentElement.style.setProperty('--color-accent-rgb', rgb)
  document.documentElement.style.setProperty('--color-accent', hex)
}
