const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const { ApiError } = require("./errors");
const { createAuthRouter } = require("./routes/auth");
const { createMembersRouter } = require("./routes/members");
const { createFundsRouter } = require("./routes/funds");
const { createPersonalRecordsRouter } = require("./routes/personalRecords");

function createApp(config) {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || config.corsOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, "Origin is not allowed by CORS."));
    },
  }));
  app.use(express.json({ limit: "32kb" }));

  app.get("/", (_request, response) => {
    response.json({ service: "Dost Foundation API", health: "/health" });
  });
  app.get("/health", (_request, response) => {
    response.json({ status: "ok", database: mongoose.connection.readyState === 1 });
  });
  app.use("/api/auth", createAuthRouter(config));
  app.use("/api/members", createMembersRouter(config));
  app.use("/api/funds", createFundsRouter(config));
  app.use("/api/personal-records", createPersonalRecordsRouter(config));

  app.use((_request, _response, next) => next(new ApiError(404, "Route not found.")));
  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && "body" in error) {
      return response.status(400).json({ message: "Request body contains invalid JSON." });
    }
    if (error.name === "ValidationError") {
      return response.status(400).json({ message: error.message });
    }
    if (error.name === "CastError") {
      return response.status(400).json({ message: "Invalid value supplied." });
    }
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) console.error(error);
    return response.status(status).json({ message: status === 500 ? "Internal server error." : error.message });
  });

  return app;
}

module.exports = { createApp };
