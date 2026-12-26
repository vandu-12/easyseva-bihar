import { createContext, useContext, useEffect, useState } from 'react'

export const Lang = createContext('hi')

export function useLang() {
  const lang = useContext(Lang)
  return { lang, t: (en, hi) => (lang === 'hi' ? hi : en), pick: (o, k) => o[`${k}_${lang}`] }
}

export const icons = { aadhaar: '🪪', pan: '💳', passport: '🛂', 'income-certificate': '💰', 'caste-certificate': '📜', 'residence-certificate': '🏠', 'voter-id': '🗳️', 'driving-licence': '🚗', 'ration-card': '🌾' }

export function useApi(url) {
  const [state, setState] = useState({ url })
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let live = true
    setState({ url })
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => live && setState({ url, data }))
      .catch((error) => live && setState({ url, error }))
    return () => { live = false }
  }, [url, tries])
  return { ...(state.url === url ? state : {}), retry: () => setTries((n) => n + 1) }
}

export function Status({ error, retry }) {
  const { t } = useLang()
  if (!error) return <p className="animate-pulse py-16 text-center">⏳ {t('Loading…', 'लोड हो रहा है…')}</p>
  return (
    <div className="card my-8 text-center">
      <p className="mb-4">😕 {error === 404 ? t('Page not found', 'पेज नहीं मिला') : t('Something went wrong', 'कुछ गड़बड़ हो गई')}</p>
      <button className="btn" onClick={retry}>{t('Try again', 'फिर कोशिश करें')}</button>
    </div>
  )
}
