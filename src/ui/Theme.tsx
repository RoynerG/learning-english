import { Moon, Sun } from 'lucide-react'
import { useEffect, useSyncExternalStore } from 'react'
import { getState, update, useStore } from '../lib/store'

const KEY = 'anden.theme', sys = matchMedia('(prefers-color-scheme: dark)')
const watch = (f: () => void) => { sys.addEventListener('change', f); return () => sys.removeEventListener('change', f) }
/** Tema que se ve ahora. Sin cuenta abierta se usa el último de este dispositivo. */
export function useDark() {
  const s = useStore().settings, auto = useSyncExternalStore(watch, () => sys.matches), t = s.level ? s.theme : localStorage.getItem(KEY) ?? 'auto'
  return t === 'auto' ? auto : t === 'dark'
}
export function useTheme() {
  const dark = useDark(), s = useStore().settings
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())
    if (s.level) try { localStorage.setItem(KEY, s.theme) } catch { /* sin espacio: solo se pierde el recuerdo del tema */ }
  }, [dark, s.level, s.theme])
}
export function ThemeButton({ text }: { text?: boolean }) {
  const dark = useDark(), I = dark ? Sun : Moon, name = dark ? 'Modo claro' : 'Modo oscuro'
  return <button type="button" className={text ? 'nav theme' : 'btn quiet theme'} aria-label={name} title={name} onClick={() => update((s) => { s.settings = { ...getState().settings, theme: dark ? 'light' : 'dark', at: Date.now() } })}><I size={22} />{text && name}</button>
}
