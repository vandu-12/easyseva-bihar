import { useState } from 'react'
import { useLang } from './shared.jsx'

export default function Chat() {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [busy, setBusy] = useState(false)

  async function send(e) {
    e.preventDefault()
    const message = input.trim()
    if (!message || busy) return
    setInput('')
    setBusy(true)
    setMessages((m) => [...m, { me: true, text: message }])
    let answer
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, lang }),
      })
      const data = await r.json()
      answer = r.ok ? data.reply
        : r.status === 429 ? t('Too many questions. Please wait a minute.', 'बहुत सवाल हो गए। एक मिनट रुकें।')
        : t('Could not answer right now.', 'अभी जवाब नहीं दे पा रहा।') + ` (${data.error})`
    } catch {
      answer = t('No connection.', 'कनेक्शन नहीं है।')
    }
    setMessages((m) => [...m, { text: answer }])
    setBusy(false)
  }

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="fixed right-4 bottom-4 z-20 cursor-pointer rounded-full bg-sun px-5 py-3 font-bold text-ink shadow-xl hover:scale-105">
        💬 {t('Ask EasySeva', 'EasySeva से पूछें')}
      </button>
    )

  return (
    <aside aria-label="Ask EasySeva" className="card fixed inset-0 z-20 flex flex-col !rounded-none !p-4 shadow-2xl lg:left-auto lg:w-96">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold">💬 {t('Ask EasySeva', 'EasySeva से पूछें')}</h2>
        <button onClick={() => setOpen(false)} aria-label={t('Close', 'बंद करें')} className="cursor-pointer px-3 text-2xl">✕</button>
      </div>
      <div className="my-3 flex-1 space-y-3 overflow-y-auto" aria-live="polite">
        <p className="text-base">{t('Ask about any service. Never type your Aadhaar or PAN number.', 'किसी भी सेवा के बारे में पूछें। अपना आधार या पैन नंबर कभी न लिखें।')}</p>
        {messages.map((m, i) => (
          <p key={i} className={`w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 ${m.me ? 'ml-auto bg-amber-200 text-slate-900' : 'bg-slate-100 text-slate-900'}`}>{m.text}</p>
        ))}
        {busy && <p className="animate-pulse">⏳</p>}
      </div>
      <form onSubmit={send} className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} maxLength="500" aria-label={t('Question', 'सवाल')}
          placeholder={t('Type your question…', 'अपना सवाल लिखें…')} className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2" />
        <button disabled={busy} className="cursor-pointer rounded-full bg-sun px-4 font-bold text-ink disabled:opacity-50">{t('Send', 'भेजें')}</button>
      </form>
    </aside>
  )
}
