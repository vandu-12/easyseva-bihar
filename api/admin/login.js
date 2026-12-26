import bcrypt from 'bcryptjs'
import { getPool } from '../_lib/db.js'
import { route, rateLimit, text, signToken, HttpError } from '../_lib/http.js'

export default route({
  async POST(req, res) {
    await rateLimit(req, 'login', 5, 900)
    const username = text(req.body?.username, 'username', 50)
    const password = String(req.body?.password || '').slice(0, 100)
    const [[admin]] = await getPool().execute('SELECT id, password_hash FROM admins WHERE username = ?', [username])
    if (!admin || !(await bcrypt.compare(password, admin.password_hash)))
      throw new HttpError(401, 'Wrong username or password')
    res.status(200).json({ token: signToken(admin.id) })
  },
})
