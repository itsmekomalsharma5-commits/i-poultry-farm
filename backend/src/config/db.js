import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

export const connectDatabase = async (overrideUri) => {
  mongoose.set('strictQuery', true);

  if (overrideUri) {
    await mongoose.connect(overrideUri);
    return mongoose.connection;
  }

  if (env.useInMemoryDb) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log('Connected to in-memory MongoDB instance');
    return mongoose.connection;
  }

  try {
    await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 4000 });
    console.log('Connected to MongoDB');
    return mongoose.connection;
  } catch (err) {
    if (env.nodeEnv === 'development') {
      console.warn('Local MongoDB unavailable, starting mongodb-memory-server for development...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      await mongoose.connect(uri);
      console.log('Connected to development in-memory MongoDB instance');
      return mongoose.connection;
    }
    throw err;
  }
};

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

