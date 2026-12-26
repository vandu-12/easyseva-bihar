import { readFile } from 'node:fs/promises'
import mysql from 'mysql2/promise'

const url = new URL(process.env.DATABASE_URL)
const name = url.pathname.slice(1)
if (!/^\w+$/.test(name)) throw new Error('Put a database name at the end of DATABASE_URL')
url.pathname = '/'

const db = await mysql.createConnection({
  uri: url.toString(),
  ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  charset: 'utf8mb4',
  multipleStatements: true, // only for our own .sql files
})
await db.query(`CREATE DATABASE IF NOT EXISTS \`${name}\``)
await db.query(`USE \`${name}\``)
for (const file of ['db/schema.sql', 'db/seed.sql']) {
  await db.query(await readFile(file, 'utf8'))
  console.log('Done:', file)
}
const [rows] = await db.query(`SELECT d.slug,
  (SELECT COUNT(*) FROM steps s WHERE s.document_id = d.id) AS steps,
  (SELECT COUNT(*) FROM requirements r WHERE r.document_id = d.id) AS requirements
  FROM documents d ORDER BY d.id`)
console.table(rows)
await db.end()
