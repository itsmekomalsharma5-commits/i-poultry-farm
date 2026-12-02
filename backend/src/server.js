import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { seedInitialData } from './seeds/seedData.js';

const startServer = async () => {
  try {
    await connectDatabase();
    await seedInitialData({ onlyIfEmpty: true });

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`GreenFeather Poultry API running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();

