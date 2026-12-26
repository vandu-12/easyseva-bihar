import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { icons, Status, useApi, useLang } from '../shared.jsx'

const SECTIONS = [
  ['certificate', '📜', 'Certificates', 'प्रमाण पत्र'],
  ['personal', '👤', 'Personal Documents', 'व्यक्तिगत दस्तावेज़'],
  ['identity', '🪪', 'Identity & Travel', 'पहचान और यात्रा'],
  ['food', '🌾', 'Food & Civil Supplies', 'खाद्य एवं आपूर्ति'],
  ['land', '🗺️', 'Land & Property', 'भूमि और संपत्ति'],
  ['schemes', '🏛️', 'Government Schemes', 'सरकारी योजनाएँ'],
  ['work', '🛠️', 'Labour & Employment', 'श्रम और रोज़गार'],
  ['bills', '💡', 'Bill Payments', 'बिल भुगतान'],
]
const PER_PAGE = 9 // sections are never split
const TINTS = { certificate: 'bg-amber-100', personal: 'bg-rose-100', identity: 'bg-sky-100', food: 'bg-lime-100', land: 'bg-emerald-100', schemes: 'bg-violet-100', work: 'bg-orange-100', bills: 'bg-yellow-100' }
const order = (d) => SECTIONS.findIndex(([key]) => key === d.category)
const words = (text) => text.toLowerCase().replace(/aadhar/g, 'aadhaar').split(/[\s/()-]+/).filter(Boolean)

// Every typed word must be the start of a word in the name
function matches(doc, query) {
  const have = words(`${doc.name_en} ${doc.name_hi} ${doc.slug}`)
  return words(query).every((w) => have.some((h) => h.startsWith(w)))
}

export default function Home() {
  const { t, pick } = useLang()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams() // keeps search and page after Back
  const q = params.get('q') ?? ''
  const cat = params.get('c') ?? ''
  const { data, error, retry } = useApi('/api/documents')

  const found = (data ?? []).filter((d) => order(d) >= 0 && (!cat || d.category === cat) && matches(d, q)).sort((a, b) => order(a) - order(b))
  const groups = SECTIONS.reduce((list, [key]) => {
    const items = found.filter((d) => d.category === key)
    if (!items.length) return list
    const last = list.at(-1)
    if (last && last.length + items.length <= PER_PAGE) last.push(...items)
    else list.push([...items])
    return list
  }, [])
  const pages = Math.max(1, groups.length)
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1))
  const shown = groups[page - 1] ?? []

  const update = (nextQ, nextPage, nextCat = cat) =>
    setParams({ ...(nextQ && { q: nextQ }), ...(nextCat && { c: nextCat }), ...(nextPage > 1 && { page: nextPage }) }, { replace: true })

  function goTo(next) {
    update(q, next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Enter key and Search button
  function search(e) {
    e.preventDefault()
    const s = q.trim().toLowerCase()
    if (!s) return
    const exact = found.find((d) => [d.slug, d.name_en.toLowerCase(), d.name_hi].includes(s))
    const doc = exact ?? (found.length === 1 ? found[0] : null)
    if (doc) navigate(`/documents/${doc.slug}`)
  }

  return (
    <>
      <section className="rounded-b-[2.5rem] bg-ink px-4 py-8 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <h1 className="text-3xl leading-tight font-extrabold md:text-5xl">
              {t('Bihar government services, made easy', 'बिहार की सरकारी सेवाएँ, अब आसान')}
            </h1>
            <p className="mt-3 text-xl text-blue-200">📱 {t('Apply online from home', 'घर बैठे ऑनलाइन आवेदन करें')}</p>
            <form onSubmit={search} role="search" className="mt-6 flex flex-col gap-3 md:flex-row">
              <input type="search" value={q} onChange={(e) => update(e.target.value, 1, '')}
                aria-label={t('Search', 'खोजें')} placeholder={t('Aadhaar, PAN, Caste…', 'आधार, पैन, जाति…')}
                className="w-full min-w-0 flex-1 rounded-full bg-white px-6 py-3 text-slate-900 shadow-lg" />
              <button className="cursor-pointer rounded-full bg-sun px-7 py-3 font-bold text-ink">🔍 {t('Search', 'खोजें')}</button>
            </form>
          </div>
          <img src="/banner.jpg" alt={t('A woman using a phone outside her village home', 'गाँव के घर के बाहर फ़ोन चलाती महिला')}
            className="block h-auto w-full rounded-3xl shadow-xl ring-4 ring-white/20" />
        </div>
      </section>
      <div className="flex flex-wrap justify-center gap-4 px-4 pt-6">
        {[['aadhaar', '🪪', 'Aadhaar', 'आधार'], ['pan', '💳', 'PAN', 'पैन'], ['ration-card', '🌾', 'Ration', 'राशन'], ['income-certificate', '💰', 'Income', 'आय']].map(([slug, icon, en, hi]) => (
          <Link key={slug} to={`/documents/${slug}`} className="group w-20 text-center font-bold">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-amber-100 text-3xl ring-2 ring-sun transition group-hover:scale-110">{icon}</span>
            {t(en, hi)}
          </Link>
        ))}
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex flex-wrap justify-center gap-2" role="group" aria-label="Category">
          {[['', '✨', 'All', 'सभी'], ...SECTIONS].map(([key, icon, en, hi]) => (
            <button key={key} aria-pressed={cat === key} onClick={() => update('', 1, key)}
              className={`cursor-pointer rounded-full px-4 py-2 text-base font-bold ring-1 ring-slate-300 hover:ring-sun ${cat === key ? 'bg-sun text-ink' : ''}`}>
              {icon} {t(en, hi)}
            </button>
          ))}
        </div>
        {!data ? <Status error={error} retry={retry} /> : !found.length ? (
          <p role="alert" className="card text-center text-2xl">❌ {t('Not found', 'नहीं मिला')}</p>
        ) : SECTIONS.map(([key, icon, en, hi]) => {
          const items = shown.filter((d) => d.category === key)
          return items.length > 0 && (
            <section key={key} className="mb-8">
              <h2 className="mb-4 text-2xl font-extrabold text-ink">{icon} {t(en, hi)}</h2>
              <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((d) => (
                  <li key={d.slug}>
                    <Link to={`/documents/${d.slug}`} className="card flex h-full items-center gap-3 transition hover:-translate-y-1 hover:shadow-xl hover:ring-sun">
                      <span className={`grid size-14 shrink-0 place-items-center rounded-2xl text-2xl ${TINTS[key]}`}>{icons[d.slug] ?? icon}</span>
                      <span className="flex-1 font-bold text-ink">{pick(d, 'name')}</span>
                      <span aria-hidden className="text-2xl text-sun">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        {pages > 1 && (
          <nav aria-label="Pages" className="flex flex-col items-center gap-3 md:flex-row md:justify-center">
            <button className="btn" disabled={page === 1} onClick={() => goTo(page - 1)}>← {t('Previous', 'पिछला')}</button>
            <div className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => goTo(n)} aria-current={n === page ? 'page' : undefined}
                  aria-label={`${t('Page', 'पेज')} ${n}`}
                  className={`size-11 cursor-pointer rounded-full font-bold ring-1 ring-slate-300 hover:ring-sun ${n === page ? 'bg-sun text-ink' : ''}`}>{n}</button>
              ))}
            </div>
            <button className="btn" disabled={page === pages} onClick={() => goTo(page + 1)}>{t('Next', 'अगला')} →</button>
          </nav>
        )}
      </div>
    </>
  )
}
