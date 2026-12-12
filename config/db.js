const mongoose = require('mongoose');

// The connection is cached so serverless invocations reuse it
let pending;

module.exports = async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
  if (!pending) {
    mongoose.set('strictQuery', true);
    pending = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
      .then((conn) => console.log(`MongoDB connected: ${conn.connection.host}`))
      .finally(() => { pending = null; });
  }
  await pending;
};
