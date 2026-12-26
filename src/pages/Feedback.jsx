import { useState } from 'react'
import { useLang } from '../shared.jsx'

export default function Feedback() {
  const { t } = useLang()
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!rating || !message.trim()) return setStatus('empty')
    setStatus('sending')
    try {
      const r = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, message }),
      })
      setStatus(r.ok ? 'done' : r.status === 429 ? 'limit' : 'error')
    } catch { setStatus('error') }
  }

  const notes = {
    empty: t('Choose stars and write a message.', 'तारे चुनें और संदेश लिखें।'),
    limit: t('Too many tries. Please wait.', 'बहुत बार भेजा गया। थोड़ा रुकें।'),
    error: t('Not sent. Remove any Aadhaar or PAN number and try again.', 'नहीं भेजा गया। आधार या पैन नंबर हटाकर फिर भेजें।'),
  }

  if (status === 'done') return <p className="card mx-4 my-12 text-center text-2xl">🎉 {t('Thank you!', 'धन्यवाद!')}</p>

  return (
    <form onSubmit={submit} className="card mx-auto my-8 w-[92%] max-w-xl space-y-4">
      <h1 className="text-3xl font-extrabold text-ink">{t('Your feedback', 'आपका सुझाव')}</h1>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} aria-label={`${n} star`} aria-pressed={rating === n} onClick={() => setRating(n)}
            className={`cursor-pointer text-4xl transition hover:scale-125 ${n <= rating ? 'text-sun' : 'text-slate-300'}`}>★</button>
        ))}
      </div>
      <textarea rows="4" maxLength="1000" value={message} onChange={(e) => setMessage(e.target.value)}
        aria-label={t('Message', 'संदेश')} placeholder={t('Write here…', 'यहाँ लिखें…')}
        className="w-full rounded-2xl border border-slate-300 p-4" />
      <p className="text-base text-slate-500">🔒 {t('Never write your Aadhaar or PAN number.', 'अपना आधार या पैन नंबर कभी न लिखें।')}</p>
      {notes[status] && <p role="alert" className="text-red-700">{notes[status]}</p>}
      <button className="btn" disabled={status === 'sending'}>{status === 'sending' ? '…' : t('Send', 'भेजें')}</button>
    </form>
  )
}
