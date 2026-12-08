import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { strings } from './strings'

const LanguageContext = createContext(null)
const KEY = 'vak_lang'

function readSaved() {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'te' || v === 'en' ? v : null
  } catch {
    return null
  }
}

function lookup(dict, key) {
  return key.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), dict)
}

export function LanguageProvider({ children, defaultLang = 'en' }) {
  const [lang, setLangState] = useState(() => readSaved() || defaultLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next) => {
    setLangState(next)
    try { localStorage.setItem(KEY, next) } catch { /* ignore */ }
  }, [])

  /** Applies the site's default language for visitors who have not chosen one yet. */
  const applyDefault = useCallback((def) => {
    if ((def === 'en' || def === 'te') && !readSaved()) setLangState(def)
  }, [])

  const t = useCallback((key) => lookup(strings[lang], key) ?? lookup(strings.en, key) ?? key, [lang])

  const value = useMemo(() => ({ lang, setLang, t, applyDefault }), [lang, setLang, t, applyDefault])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider')
  return ctx
}
