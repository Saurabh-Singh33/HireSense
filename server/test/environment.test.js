import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { validateServerEnvironment } from "../src/config/environment.js";

const productionEnvironment = {
  NODE_ENV: "production",
  PORT: "5000",
  TRUST_PROXY: "1",
  JWT_SECRET: "j".repeat(32),
  MONGODB_URI: "mongodb+srv://user:password@cluster.example.net/hiresense",
  CLIENT_URL: "https://app.example.net",
  ML_SERVICE_URL: "https://ml.example.net",
  ML_SERVICE_TIMEOUT_MS: "60000",
  ML_INTERNAL_SERVICE_KEY: "k".repeat(32),
  RESUME_STORAGE_DIR: path.resolve("persistent-resumes")
};

test("production environment requires remote services, HTTPS origin, secrets, and persistent storage", () => {
  const config = validateServerEnvironment(productionEnvironment);
  assert.equal(config.host, "0.0.0.0");
  assert.equal(config.port, 5000);
  assert.equal(config.trustProxy, 1);
});

test("production environment requires HTTPS for remote ML and rejects short internal keys", () => {
  assert.throws(
    () => validateServerEnvironment({ ...productionEnvironment, ML_SERVICE_URL: "http://ml.internal:8000" }),
    /remote HTTPS host/
  );
  assert.throws(
    () => validateServerEnvironment({ ...productionEnvironment, ML_SERVICE_URL: "https://localhost:8000" }),
    /remote HTTPS host/
  );
  assert.throws(
    () => validateServerEnvironment({ ...productionEnvironment, ML_INTERNAL_SERVICE_KEY: "short" }),
    /at least 32 bytes/
  );
});

test("development keeps loopback defaults while still validating the JWT secret", () => {
  const config = validateServerEnvironment({ JWT_SECRET: "d".repeat(32) });
  assert.equal(config.host, "127.0.0.1");
  assert.equal(config.port, 5000);
  assert.throws(() => validateServerEnvironment({ JWT_SECRET: "short" }), /at least 32 bytes/);
});
