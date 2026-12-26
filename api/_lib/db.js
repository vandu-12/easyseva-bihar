import mysql from 'mysql2/promise'

let pool

export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
  pool ??= mysql.createPool({
    uri: process.env.DATABASE_URL,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    charset: 'utf8mb4',
    dateStrings: true,
    connectionLimit: 3,
  })
  return pool
}
