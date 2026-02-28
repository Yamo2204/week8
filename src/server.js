const app = require('./app');
const { initDb } = require('./db');
const { port } = require('./config');

async function start() {
  await initDb();
  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
