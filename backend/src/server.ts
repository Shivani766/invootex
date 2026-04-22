import 'dotenv/config';

import * as Sentry from '@sentry/node';

import { createApp } from './app';
import { connectDb, isDbReady } from './config/db';
import { env } from './config/env';
import { seedTemplatesIfEmpty } from './modules/templates/template.service';

async function main() {
  if (env.SENTRY_DSN) {
    Sentry.init({
      dsn: env.SENTRY_DSN,
      environment: env.NODE_ENV,
    });
  }

  await connectDb();
  await seedTemplatesIfEmpty();

  const app = createApp();

  // readiness endpoint needs DB state, register after DB connect
  app.get('/ready', (_req, res) => {
    if (isDbReady()) return res.status(200).send('ready');
    return res.status(503).send('not ready');
  });

  app.listen(env.PORT, () => {
    console.log(`API listening on :${env.PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

