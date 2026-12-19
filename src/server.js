const path = require("node:path");
const dotenv = require("dotenv");
const express = require("express");
const mongoose = require("mongoose");
const { loadConfig } = require("./config");
const { createApp } = require("./app");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const config = loadConfig();
let connectionPromise;

mongoose.connection.on("disconnected", () => {
  connectionPromise = undefined;
});

function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(config.mongoUri).catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }
  return connectionPromise;
}

const app = express();
app.use((_request, response, next) => {
  connectToDatabase().then(
    () => next(),
    (error) => {
      console.error(`MongoDB connection failed: ${error.message}`);
      response.status(503).json({ message: "Database unavailable." });
    },
  );
});
app.use(createApp(config));

async function start() {
  await connectToDatabase();
  app.listen(config.port, () => {
    console.log(`Dost Foundation API listening on port ${config.port}`);
  });
}

if (require.main === module && !process.env.VERCEL) {
  start().catch((error) => {
    console.error(`Backend startup failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = app;
