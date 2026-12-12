const mongoose = require("mongoose");

const mongoUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/Abacus";

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  await mongoose.connect(mongoUrl);
  console.log("Connected to MongoDB");
  return mongoose.connection;
}

module.exports = connectDatabase;
