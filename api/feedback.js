import { getPool } from './_lib/db.js'
import { route, rateLimit, text, HttpError } from './_lib/http.js'

export default route({
  async POST(req, res) {
    await rateLimit(req, 'feedback', 5, 600)
    const rating = Number(req.body?.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'rating must be 1 to 5')
    const message = text(req.body?.message, 'message', 1000)
    // Block Aadhaar (12 digits) and PAN patterns so they are never stored
    if (/(\d[\s-]?){12}|[a-z]{5}\d{4}[a-z]/i.test(message))
      throw new HttpError(400, 'Please remove Aadhaar or PAN numbers')
    await getPool().execute('INSERT INTO feedback (rating, message) VALUES (?, ?)', [rating, message])
    res.status(201).json({ ok: true })
  },
})
