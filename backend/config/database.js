import mongoose from 'mongoose';

mongoose.set('bufferCommands', false);

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('MONGODB_URI is not configured. Database-backed API requests will return 503 until Atlas is configured.');
    return false;
  }
  try {
    await mongoose.connect(uri, { dbName: 'shopez', serverSelectionTimeoutMS: 10000 });
    console.info(`MongoDB connected (${mongoose.connection.name}).`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection failed (${error.name || 'unknown error'}).`);
    return false;
  }
}
