import { getPool } from './_lib/db.js'
import { route, rateLimit, text, HttpError } from './_lib/http.js'

async function guides() {
  const db = getPool()
  const [docs] = await db.query('SELECT * FROM documents ORDER BY id')
  const [steps] = await db.query('SELECT document_id, text_en FROM steps ORDER BY document_id, step_no')
  const [reqs] = await db.query('SELECT document_id, item_en FROM requirements ORDER BY document_id, sort_no')
  const join = (rows, id, key) => rows.filter((r) => r.document_id === id).map((r) => r[key]).join('; ')
  return docs.map((d) => `## ${d.name_en} / ${d.name_hi}
Eligibility: ${d.eligibility_en}
Documents: ${join(reqs, d.id, 'item_en')}
Steps: ${join(steps, d.id, 'text_en')}
Fees: ${d.fees_en} | Time: ${d.processing_en}
Official website: ${d.official_url} | Verified: ${d.last_verified || 'no'}`).join('\n')
}

export default route({
  async POST(req, res) {
    await rateLimit(req, 'chat', 8, 60)
    const message = text(req.body?.message, 'message', 500)
    if (/(\d[\s-]?){12}|[a-z]{5}\d{4}[a-z]/i.test(message))
      throw new HttpError(400, 'Please remove Aadhaar or PAN numbers')
    const { GEMINI_API_KEY: key, GEMINI_MODEL: model } = process.env
    if (!key || !model) throw new HttpError(503, 'Chat is not set up')

    const system = `You are EasySeva Bihar's helper. Answer ONLY from the GUIDES below, in ${req.body?.lang === 'en' ? 'simple English' : 'simple Hindi'}, in short plain text without markdown.
If the answer is not in the guides, say you do not know and give the official website if a guide matches. Never invent fees, dates or rules. If Verified is "no", tell the user to confirm on the official website.
GUIDES:
${await guides()}`

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: message }] }],
      }),
    })
    const data = await r.json()
    if (!r.ok) {
      console.error('Gemini error', r.status, data.error?.message)
      throw new HttpError(r.status === 429 ? 429 : 502, 'Chat service error')
    }
    const reply = data.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('').trim()
    if (!reply) throw new HttpError(502, 'No answer')
    res.status(200).json({ reply })
  },
})
