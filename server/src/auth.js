const Router = require('@koa/router');
const bcrypt = require('bcryptjs');
const { getPool } = require('./db');

const router = new Router({ prefix: '/api/auth' });

router.post('/register', async (ctx) => {
  const { email, password } = ctx.request.body || {};
  if (!email || !password) {
    ctx.status = 400;
    ctx.body = { error: 'Email and password are required' };
    return;
  }

  const pool = await getPool();
  const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (rows.length > 0) {
    ctx.status = 409;
    ctx.body = { error: 'Email already registered' };
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, passwordHash]);

  ctx.body = { id: result.insertId, email };
});

router.post('/login', async (ctx) => {
  const { email, password } = ctx.request.body || {};
  if (!email || !password) {
    ctx.status = 400;
    ctx.body = { error: 'Email and password are required' };
    return;
  }

  const pool = await getPool();
  const [rows] = await pool.query('SELECT id, email, password_hash FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if (!user) {
    ctx.status = 401;
    ctx.body = { error: 'Invalid credentials' };
    return;
  }

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    ctx.status = 401;
    ctx.body = { error: 'Invalid credentials' };
    return;
  }

  ctx.session.userId = user.id;
  ctx.body = { id: user.id, email: user.email };
});

router.post('/logout', async (ctx) => {
  ctx.session = null;
  ctx.body = { success: true };
});

router.get('/me', async (ctx) => {
  const userId = ctx.session.userId;
  if (!userId) {
    ctx.status = 401;
    ctx.body = { authenticated: false };
    return;
  }

  const pool = await getPool();
  const [rows] = await pool.query('SELECT id, email FROM users WHERE id = ?', [userId]);
  const user = rows[0];
  if (!user) {
    ctx.status = 401;
    ctx.body = { authenticated: false };
    return;
  }
  ctx.body = { authenticated: true, user };
});

module.exports = router;