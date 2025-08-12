const Koa = require('koa');
const Router = require('@koa/router');
const bodyParser = require('koa-bodyparser');
const session = require('koa-session').default;
const serve = require('koa-static');
const path = require('path');
const send = require('koa-send');
const { NODE_ENV } = require('./config');

const { runMigrations } = require('./db');
const authRouter = require('./auth');

const app = new Koa();
app.keys = [process.env.SESSION_SECRET || 'insecure_session_key'];

app.use(bodyParser());
app.use(session({
  key: 'koa.sess',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  httpOnly: true,
  sameSite: 'lax',
  renew: true,
}, app));

const apiRouter = new Router();
apiRouter.use(authRouter.routes());
app.use(apiRouter.routes()).use(apiRouter.allowedMethods());

const clientDistPath = path.resolve(__dirname, '../../client/dist');
app.use(serve(clientDistPath));

app.use(async (ctx) => {
  if (ctx.method !== 'GET') return;
  if (ctx.path.startsWith('/api/')) return;
  await send(ctx, 'index.html', { root: clientDistPath });
});

const port = Number(process.env.PORT || 3001);

runMigrations()
  .catch((err) => {
    console.error('Migrations failed (database may be down):', err && (err.message || err));
  })
  .finally(() => {
    app.listen(port, () => {
      console.log(`Server (${NODE_ENV}) listening on http://localhost:${port}`);
    });
  });