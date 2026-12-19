const path = require("node:path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { loadConfig } = require("./config");
const { createApp } = require("./app");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function start() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const app = createApp(config);
  app.listen(config.port, () => {
    console.log(`Dost Foundation API listening on port ${config.port}`);
  });
}

start().catch((error) => {
  console.error(`Backend startup failed: ${error.message}`);
  process.exitCode = 1;
});
