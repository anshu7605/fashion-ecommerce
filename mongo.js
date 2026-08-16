const mongoose = require("mongoose");

let isConnected = false;

async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in backend environment");
  }
  if (isConnected) return;

  mongoose.set("strictQuery", true);
  // eslint-disable-next-line no-console
  console.log("Connecting to MongoDB...");
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 15000,
  });
  isConnected = true;
  // eslint-disable-next-line no-console
  console.log("MongoDB connected.");
}

module.exports = { connectMongo };

