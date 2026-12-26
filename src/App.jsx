import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { Lang } from './shared.jsx'
import Chat from './Chat.jsx'
import Admin from './pages/Admin.jsx'
import Home from './pages/Home.jsx'
import Detail from './pages/Detail.jsx'
import Feedback from './pages/Feedback.jsx'

// useState that is remembered in this browser
function useSaved(key, initial) {
  const [value, setValue] = useState(() => {
    try { return localStorage.getItem(key) ?? initial } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(key, value) } catch { /* storage blocked */ }
  }, [key, value])
  return [value, setValue]
}

export default function App() {
  const [lang, setLang] = useSaved('lang', 'hi')
  const [theme, setTheme] = useSaved('theme', 'light')
  const [open, setOpen] = useState(false)
  const dark = theme === 'dark'
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  const t = (en, hi) => (lang === 'hi' ? hi : en)
  const link = ({ isActive }) => `block rounded-full px-4 py-2 font-medium hover:bg-white/10 ${isActive ? 'bg-white/15' : ''}`

  return (
    <Lang.Provider value={lang}>
      <div className="flex min-h-screen flex-col" lang={lang}>
        <header className="bg-ink text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
            <Link to="/" className="mr-auto text-2xl font-extrabold">Easy<span className="text-sun">Seva</span> Bihar</Link>
            <div className="flex rounded-full bg-white/10 p-1" role="group" aria-label="Language">
              {[['hi', 'हिंदी'], ['en', 'English']].map(([code, label]) => (
                <button key={code} aria-pressed={lang === code} onClick={() => setLang(code)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-bold ${lang === code ? 'bg-sun text-ink' : 'text-white'}`}>{label}</button>
              ))}
            </div>
            <button className="cursor-pointer rounded-full bg-white/10 px-3 py-1.5 text-xl" onClick={() => setTheme(dark ? 'light' : 'dark')}
              aria-label={dark ? t('Light mode', 'लाइट मोड') : t('Dark mode', 'डार्क मोड')}>{dark ? '☀️' : '🌙'}</button>
            <button className="text-3xl md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
            <nav className={`${open ? 'block' : 'hidden'} w-full md:flex md:w-auto`} onClick={() => setOpen(false)}>
              <NavLink to="/" end className={link}>{t('Home', 'होम')}</NavLink>
              <NavLink to="/feedback" className={link}>{t('Feedback', 'सुझाव')}</NavLink>
            </nav>
          </div>
        </header>
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/documents/:slug" element={<Detail />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Chat />
        <footer className="bg-amber-100 px-4 py-4 text-center text-base">
          ⚠️ {t('This is not a government website. Always check the official website.', 'यह सरकारी वेबसाइट नहीं है। आधिकारिक वेबसाइट पर ज़रूर जाँचें।')}
        </footer>
      </div>
    </Lang.Provider>
  )
}
