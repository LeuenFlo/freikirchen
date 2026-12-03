import { buildApp } from './app';
import { config } from './config';

const app = buildApp();
app.listen({ port: config.port, host: config.host })
  .then(() => app.log.info(`Kirche finden Backend läuft (Datenquelle: ${config.dataSource})`))
  .catch((err) => { app.log.error(err); process.exit(1); });
