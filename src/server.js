const http = require('http');
const { setTimeout: delay } = require('node:timers/promises');
const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const configureSocket = require('./config/socket');
const { startSchedulers } = require('./services/scheduler.service');

async function bootstrap() {
  const server = http.createServer(app);
  configureSocket(server, app);

  server.listen(env.port, () => {
    console.log(`[server] TutorLink API running at http://localhost:${env.port}`);
  });

  // The driver handles reconnects after its first successful connection.
  for (;;) {
    try {
      await connectDB();
      break;
    } catch (error) {
      console.error('[database] connection failed; retrying in 30 seconds', error.name);
      await delay(30_000);
    }
  }
  startSchedulers();
}

bootstrap().catch((error) => {
  console.error('[server] failed to start', error);
  process.exit(1);
});
