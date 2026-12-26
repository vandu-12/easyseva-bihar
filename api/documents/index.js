import { getPool } from '../_lib/db.js'
import { route, requireAdmin } from '../_lib/http.js'
import { saveDocument } from '../_lib/documents.js'

export default route({
  async GET(req, res) {
    const q = String(req.query.q || '').slice(0, 60).replace(/[\\%_]/g, '\\$&')
    const like = `%${q}%`
    const [rows] = await getPool().execute(
      `SELECT slug, category, state, name_en, name_hi, last_verified FROM documents
       WHERE LOWER(name_en) LIKE LOWER(?) OR name_hi LIKE ? ORDER BY id`, [like, like])
    res.status(200).json(rows)
  },
  async POST(req, res) {
    requireAdmin(req)
    await saveDocument(req.body)
    res.status(201).json({ ok: true })
  },
})
