import { getPool } from './db.js'
import { HttpError, text } from './http.js'

const FIELDS = ['slug', 'category', 'state', 'name_en', 'name_hi', 'eligibility_en', 'eligibility_hi',
  'fees_en', 'fees_hi', 'processing_en', 'processing_hi', 'official_url']
const LIMITS = { slug: 80, category: 40, state: 60, name_en: 150, name_hi: 150, fees_en: 255,
  fees_hi: 255, processing_en: 255, processing_hi: 255, official_url: 500 }

function list(value, name, keys, min, max) {
  if (!Array.isArray(value) || value.length < min || value.length > 30)
    throw new HttpError(400, `${name} must have ${min} to 30 items`)
  return value.map((item) => keys.map((k) => text(item?.[k], `${name}.${k}`, max)))
}

function validate(body = {}) {
  const values = FIELDS.map((f) => text(body[f], f, LIMITS[f]))
  if (!/^[a-z0-9-]+$/.test(values[0])) throw new HttpError(400, 'slug: use a-z, 0-9 and -')
  if (!values.at(-1).startsWith('https://')) throw new HttpError(400, 'official_url must start with https://')
  const date = body.last_verified || null
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))))
    throw new HttpError(400, 'last_verified must be YYYY-MM-DD')
  return {
    values: [...values, date],
    steps: list(body.steps, 'steps', ['text_en', 'text_hi'], 1, 2000),
    reqs: list(body.requirements, 'requirements', ['item_en', 'item_hi'], 0, 300),
  }
}

// Creates a document when id is missing, otherwise updates it
export async function saveDocument(body, id) {
  const { values, steps, reqs } = validate(body)
  const columns = [...FIELDS, 'last_verified']
  const db = await getPool().getConnection()
  try {
    await db.beginTransaction()
    if (id) {
      await db.execute(`UPDATE documents SET ${columns.map((c) => `${c} = ?`)} WHERE id = ?`, [...values, id])
      await db.execute('DELETE FROM steps WHERE document_id = ?', [id])
      await db.execute('DELETE FROM requirements WHERE document_id = ?', [id])
    } else {
      const [r] = await db.execute(`INSERT INTO documents (${columns}) VALUES (${columns.map(() => '?')})`, values)
      id = r.insertId
    }
    for (const [i, s] of steps.entries())
      await db.execute('INSERT INTO steps (document_id, step_no, text_en, text_hi) VALUES (?,?,?,?)', [id, i + 1, ...s])
    for (const [i, r] of reqs.entries())
      await db.execute('INSERT INTO requirements (document_id, sort_no, item_en, item_hi) VALUES (?,?,?,?)', [id, i + 1, ...r])
    await db.commit()
  } catch (err) {
    await db.rollback()
    throw err
  } finally {
    db.release()
  }
}
