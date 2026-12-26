import { getPool } from '../_lib/db.js'
import { route, requireAdmin, HttpError } from '../_lib/http.js'
import { saveDocument } from '../_lib/documents.js'

async function find(slug) {
  const [[doc]] = await getPool().execute('SELECT * FROM documents WHERE slug = ?', [String(slug)])
  if (!doc) throw new HttpError(404, 'Document not found')
  return doc
}

export default route({
  async GET(req, res) {
    const doc = await find(req.query.slug)
    const db = getPool()
    const [steps] = await db.execute('SELECT step_no, text_en, text_hi FROM steps WHERE document_id = ? ORDER BY step_no', [doc.id])
    const [requirements] = await db.execute('SELECT item_en, item_hi FROM requirements WHERE document_id = ? ORDER BY sort_no', [doc.id])
    res.status(200).json({ ...doc, steps, requirements })
  },
  async PUT(req, res) {
    requireAdmin(req)
    const doc = await find(req.query.slug)
    await saveDocument(req.body, doc.id)
    res.status(200).json({ ok: true })
  },
  async DELETE(req, res) {
    requireAdmin(req)
    const doc = await find(req.query.slug)
    await getPool().execute('DELETE FROM documents WHERE id = ?', [doc.id]) // children cascade
    res.status(200).json({ ok: true })
  },
})
