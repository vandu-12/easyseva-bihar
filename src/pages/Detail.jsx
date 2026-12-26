import { Link, useParams } from 'react-router-dom'
import { icons, Status, useApi, useLang } from '../shared.jsx'

export default function Detail() {
  const { slug } = useParams()
  const { t, pick } = useLang()
  const { data: doc, error, retry } = useApi(`/api/documents/${slug}`)
  if (!doc) return <div className="mx-auto max-w-6xl px-4"><Status error={error} retry={retry} /></div>

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link to="/" className="font-bold text-ink hover:underline">← {t('All documents', 'सभी दस्तावेज़')}</Link>
      <h1 className="mt-3 text-3xl font-extrabold text-ink md:text-4xl">{icons[slug] ?? '📄'} {pick(doc, 'name')}</h1>
      <p className={`mt-2 inline-block rounded-full px-4 py-1 text-base ${doc.last_verified ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-900'}`}>
        {doc.last_verified ? `✔ ${t('Last verified', 'आखिरी जाँच')}: ${doc.last_verified}` : t('Not yet verified', 'अभी सत्यापन बाकी है')}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card">
            <h2 className="text-2xl font-bold">✅ {t('Who can apply', 'कौन आवेदन कर सकता है')}</h2>
            <p>{pick(doc, 'eligibility')}</p>
          </section>
          <section className="card">
            <h2 className="text-2xl font-bold">📎 {t('Keep these ready', 'ये कागज़ तैयार रखें')}</h2>
            {doc.requirements.map((r) => (
              <label key={`${slug}-${r.item_en}`} className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-amber-50">
                <input type="checkbox" className="peer size-6 accent-green-600" />
                <span className="peer-checked:text-green-700 peer-checked:line-through">{pick(r, 'item')}</span>
              </label>
            ))}
          </section>
          <section className="card">
            <h2 className="mb-4 text-2xl font-bold">🪜 {t('Steps', 'आवेदन के कदम')}</h2>
            <ol>
              {doc.steps.map((s) => (
                <li key={s.step_no} className="flex gap-4 pb-5 last:pb-0">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun font-bold text-ink">{s.step_no}</span>
                  <p className="pt-1">{pick(s, 'text')}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <aside className="card h-fit space-y-4 lg:sticky lg:top-4">
          <p><b>💰 {t('Fees', 'फ़ीस')}</b><br />{pick(doc, 'fees')}</p>
          <p><b>⏱ {t('Processing time', 'लगने वाला समय')}</b><br />{pick(doc, 'processing')}</p>
          <a className="btn md:w-full" href={doc.official_url} target="_blank" rel="noreferrer">{t('Apply online', 'ऑनलाइन आवेदन करें')} ↗</a>
          <a className="btn md:w-full" href={doc.official_url} target="_blank" rel="noreferrer">{t('Check application status', 'आवेदन की स्थिति देखें')} ↗</a>
          <p className="text-base break-all"><b>{t('Official website', 'आधिकारिक वेबसाइट')}:</b> {doc.official_url}</p>
        </aside>
      </div>
    </div>
  )
}
