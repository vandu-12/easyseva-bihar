import { createInterface } from 'node:readline/promises'
import bcrypt from 'bcryptjs'
import { getPool } from '../api/_lib/db.js'

const rl = createInterface({ input: process.stdin, output: process.stdout })
const username = (await rl.question('Admin username: ')).trim()
const password = await rl.question('Password (min 10 characters, visible while typing): ')
rl.close()
if (!username || password.length < 10) throw new Error('Username required, password min 10 characters')

const db = getPool()
await db.execute('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [
  username,
  await bcrypt.hash(password, 12),
])
console.log('Admin created')
await db.end()
