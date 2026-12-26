import { createHash } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { getPool } from './db.js'

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

export const route = (methods) => async (req, res) => {
  try {
    const fn = methods[req.method]
    if (!fn) throw new HttpError(405, 'Method not allowed')
    await fn(req, res)
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message })
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Already exists' })
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

export function text(value, name, max = 2000) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw new HttpError(400, `${name} is required (max ${max} characters)`)
  return value.trim()
}

function secret() {
  const s = process.env.JWT_SECRET
  if (!s || s.length < 32) throw new Error('JWT_SECRET must be at least 32 characters')
  return s
}

export const signToken = (id) => jwt.sign({ id }, secret(), { expiresIn: '2h' })

export function requireAdmin(req) {
  const token = req.headers.authorization?.replace(/^Bearer /, '')
  const key = secret()
  try { return jwt.verify(token, key, { algorithms: ['HS256'] }) }
  catch { throw new HttpError(401, 'Please log in') }
}

// Stored in the database because serverless functions do not share memory
export async function rateLimit(req, name, max, seconds) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0].trim()
  const slot = Math.floor(Date.now() / (seconds * 1000))
  const key = createHash('sha256').update(`${name}:${ip}:${slot}`).digest('hex')
  const db = getPool()
  await db.execute('INSERT INTO rate_limits (id, hits) VALUES (?, 1) ON DUPLICATE KEY UPDATE hits = hits + 1', [key])
  const [[row]] = await db.execute('SELECT hits FROM rate_limits WHERE id = ?', [key])
  if (row.hits > max) throw new HttpError(429, 'Too many attempts. Try again later.')
}
