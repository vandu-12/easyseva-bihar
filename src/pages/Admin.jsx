import { useState } from 'react'
import { Status, useApi, useLang } from '../shared.jsx'

const CATEGORIES = ['certificate', 'personal', 'identity', 'food', 'land', 'schemes', 'work', 'bills']
const FIELDS = ['slug', 'state', 'name_en', 'name_hi', 'eligibility_en', 'eligibility_hi', 'fees_en', 'fees_hi', 'processing_en', 'processing_hi', 'official_url']
const EMPTY = { ...Object.fromEntries(FIELDS.map((f) => [f, ''])), category: 'certificate', state: 'Bihar', last_verified: '', steps: '', requirements: '' }
const box = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900'

// "English | Hindi" on each line
const toLines = (rows, key) => rows.map((r) => `${r[`${key}_en`]} | ${r[`${key}_hi`]}`).join('\n')
const toRows = (value, key) => value.split('\n').filter((l) => l.trim()).map((l) => {
  const [en, hi] = l.split('|')
  return { [`${key}_en`]: en.trim(), [`${key}_hi`]: (hi ?? '').trim() }
})

function read() { try { return sessionStorage.getItem('token') || '' } catch { return '' } }

export default function Admin() {
  const [token, setToken] = useState(read)
  const [login, setLogin] = useState({ username: '', password: '' })
  const [form, setForm] = useState(null)
  const [old, setOld] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const { t } = useLang()
  const { data, error, retry } = useApi('/api/documents')

  function saveToken(value) {
    setToken(value)
    try { sessionStorage.setItem('token', value) } catch { /* storage blocked */ }
  }

  async function call(method, url, body) {
    setBusy(true)
    setNote('')
    try {
      const r = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
        body: body && JSON.stringify(body),
      })
      const result = await r.json()
      if (r.ok) return result
      if (r.status === 401 && token) saveToken('')
      setNote(`❌ ${result.error}`)
    } catch {
      setNote('❌ No connection')
    } finally {
      setBusy(false)
    }
  }

  async function signIn(e) {
    e.preventDefault()
    const result = await call('POST', '/api/admin/login', login)
    if (result) saveToken(result.token)
  }

  async function edit(slug) {
    const doc = await call('GET', `/api/documents/${slug}`)
    if (!doc) return
    setOld(slug)
    setForm({ ...doc, last_verified: doc.last_verified || '', steps: toLines(doc.steps, 'text'), requirements: toLines(doc.requirements, 'item') })
    window.scrollTo(0, 0)
  }

  async function save(e) {
    e.preventDefault()
    const body = { ...form, steps: toRows(form.steps, 'text'), requirements: toRows(form.requirements, 'item') }
    const ok = await call(old ? 'PUT' : 'POST', old ? `/api/documents/${old}` : '/api/documents', body)
    if (ok) { setForm(null); setNote('✅ Saved'); retry() }
  }

  async function remove(d) {
    if (!window.confirm(`Delete "${d.name_en}"?`)) return
    if (await call('DELETE', `/api/documents/${d.slug}`)) { setNote('✅ Deleted'); retry() }
  }

  const input = (name, extra) => ({ className: box, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }), ...extra })

  if (!token)
    return (
      <form onSubmit={signIn} className="card mx-auto my-10 w-[92%] max-w-md space-y-3">
        <h1 className="text-2xl font-extrabold">🔐 Admin login</h1>
        {['username', 'password'].map((f) => (
          <input key={f} required type={f === 'password' ? 'password' : 'text'} placeholder={f} aria-label={f} className={box}
            value={login[f]} onChange={(e) => setLogin({ ...login, [f]: e.target.value })} />
        ))}
        {note && <p role="alert">{note}</p>}
        <button className="btn" disabled={busy}>Login</button>
      </form>
    )

  const actions = (d) => (
    <span className="flex shrink-0 gap-2">
      <button className="cursor-pointer rounded-full bg-sun px-4 py-1 font-bold text-slate-900" onClick={() => edit(d.slug)}>Edit</button>
      <button className="cursor-pointer rounded-full bg-red-600 px-4 py-1 font-bold text-white" onClick={() => remove(d)}>Delete</button>
    </span>
  )

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-6">
      <div className="flex flex-wrap gap-3">
        <button className="btn" onClick={() => { setOld(''); setForm(EMPTY) }}>➕ {t('Add document', 'नया दस्तावेज़')}</button>
        <button className="btn" onClick={() => saveToken('')}>Logout</button>
      </div>
      {note && <p role="alert" className="font-bold">{note}</p>}

      {form && (
        <form onSubmit={save} className="card space-y-3">
          <label className="block">category<select {...input('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          {FIELDS.map((f) => <label key={f} className="block">{f}<input required {...input(f)} /></label>)}
          <label className="block">last_verified<input type="date" {...input('last_verified')} /></label>
          <label className="block">steps (one per line: English | हिंदी)<textarea required rows="4" {...input('steps')} /></label>
          <label className="block">documents (one per line: English | हिंदी)<textarea rows="4" {...input('requirements')} /></label>
          <div className="flex flex-col gap-3 md:flex-row">
            <button className="btn" disabled={busy}>Save</button>
            <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {!data ? <Status error={error} retry={retry} /> : (
        <>
          <ul className="space-y-3 lg:hidden">
            {data.map((d) => <li key={d.slug} className="card flex flex-wrap items-center justify-between gap-2"><b>{d.name_en}</b>{actions(d)}</li>)}
          </ul>
          <table className="card hidden w-full text-left lg:table">
            <thead><tr><th className="p-3">Name</th><th>Section</th><th>Verified</th><th>Action</th></tr></thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.slug} className="border-t border-slate-300">
                  <td className="p-3">{d.name_en}</td><td>{d.category}</td><td>{d.last_verified || '—'}</td><td>{actions(d)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}
