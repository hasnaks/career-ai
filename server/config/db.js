const mongoose = require("mongoose");

/**
 * Connect to MongoDB.
 *
 * `MONGODB_URI` is used when set (MongoDB Atlas or a local server).
 * In development, an empty value falls back to a local MongoDB on
 * mongodb://127.0.0.1:27017/<MONGODB_DB>.
 */
async function connectDB(options = {}) {
  const dbName = process.env.MONGODB_DB || "careerai";
  const uri =
    options.uri ||
    process.env.MONGODB_URI ||
    `mongodb://127.0.0.1:27017/${dbName}`;

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: options.timeoutMs || 15000,
  });

  const { host, name } = mongoose.connection;
  console.log(`[db] connected to ${host}/${name}`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.connection.close();
}

module.exports = { connectDB, disconnectDB };
