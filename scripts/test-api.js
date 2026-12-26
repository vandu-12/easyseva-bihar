import { createInterface } from 'node:readline/promises'

const BASE = 'http://localhost:5173/api'
async function call(name, expected, method, path, body, token) {
  const r = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  const data = await r.json()
  console.log(r.status === expected ? 'PASS' : `FAIL (${r.status} ${data.error || ''})`, name)
  return data
}

await call('list documents', 200, 'GET', '/documents')
await call('document detail', 200, 'GET', '/documents/aadhaar')
await call('save feedback', 201, 'POST', '/feedback', { rating: 5, message: 'Test feedback' })
await call('block Aadhaar number', 400, 'POST', '/feedback', { rating: 5, message: '1234 5678 9012' })
await call('block delete without login', 401, 'DELETE', '/documents/aadhaar')

const rl = createInterface({ input: process.stdin, output: process.stdout })
const username = await rl.question('Admin username: ')
const password = await rl.question('Admin password: ')
rl.close()
const { token } = await call('admin login', 200, 'POST', '/admin/login', { username, password })
if (token) {
  const doc = await (await fetch(BASE + '/documents/aadhaar')).json()
  doc.slug = 'test-doc'
  await call('create document', 201, 'POST', '/documents', doc, token)
  await call('update document', 200, 'PUT', '/documents/test-doc', doc, token)
  await call('delete document', 200, 'DELETE', '/documents/test-doc', null, token)
}
