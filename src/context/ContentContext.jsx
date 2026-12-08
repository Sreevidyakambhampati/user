import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getSiteContent } from '../services/contentService'
import { useLang } from '../i18n/LanguageContext'

const ContentContext = createContext(null)

/** Loads website content once and shares it with every page. */
export function ContentProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null })
  const { applyDefault } = useLang()

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', error: null }))
    try {
      const data = await getSiteContent()
      setState({ status: 'ready', data, error: null })
    } catch (error) {
      setState({ status: 'error', data: null, error })
    }
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => { applyDefault(state.data?.settings?.defaultLanguage) }, [state.data, applyDefault])

  useEffect(() => {
    const title = state.data?.settings?.metaTitle
    if (title) document.title = title
    const desc = state.data?.settings?.metaDescription
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc)
  }, [state.data])

  const value = useMemo(() => ({ ...state, reload: load }), [state, load])
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSite() {
  const ctx = useContext(ContentContext)
  if (!ctx) throw new Error('useSite must be used inside ContentProvider')
  return ctx
}
