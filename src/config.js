function loadConfig(environment = process.env) {
  const required = ["MONGODB_URI", "JWT_SECRET", "DEMO_EMAIL", "DEMO_PASSWORD"];
  const missing = required.filter((key) => !environment[key] || !environment[key].trim());

  if (missing.length) {
    throw new Error(`Missing required environment variable(s): ${missing.join(", ")}. Copy backend/.env.example to backend/.env and configure it.`);
  }

  if (environment.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(environment.DEMO_EMAIL)) {
    throw new Error("DEMO_EMAIL must be a valid email address.");
  }

  return {
    port: Number(environment.PORT || 3000),
    mongoUri: environment.MONGODB_URI,
    jwtSecret: environment.JWT_SECRET,
    demoEmail: environment.DEMO_EMAIL.trim().toLowerCase(),
    demoPassword: environment.DEMO_PASSWORD,
    corsOrigins: (environment.CORS_ORIGIN || "http://localhost:8081")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
}

module.exports = { loadConfig };
