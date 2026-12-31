import path from "node:path";

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

function parseUrl(name, value) {
  try {
    return new URL(value);
  } catch {
    throw new Error(`${name} must be a valid absolute URL.`);
  }
}

function isLocalHostname(hostname) {
  return LOCAL_HOSTNAMES.has(hostname.toLowerCase()) || hostname.toLowerCase().endsWith(".localhost");
}

export function validateServerEnvironment(environment = process.env) {
  const port = Number(environment.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }
  if (!environment.JWT_SECRET || Buffer.byteLength(environment.JWT_SECRET, "utf8") < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 bytes.");
  }

  const timeout = Number(environment.ML_SERVICE_TIMEOUT_MS || 60000);
  if (!Number.isInteger(timeout) || timeout < 1) {
    throw new Error("ML_SERVICE_TIMEOUT_MS must be a positive integer.");
  }

  const trustProxy = Number(environment.TRUST_PROXY || 0);
  if (!Number.isInteger(trustProxy) || trustProxy < 0) {
    throw new Error("TRUST_PROXY must be a non-negative integer.");
  }

  const production = environment.NODE_ENV === "production";
  if (production) {
    for (const name of ["MONGODB_URI", "CLIENT_URL", "ML_SERVICE_URL", "ML_INTERNAL_SERVICE_KEY", "RESUME_STORAGE_DIR"]) {
      if (!environment[name]?.trim()) {
        throw new Error(`${name} is required when NODE_ENV is production.`);
      }
    }

    const mongoUrl = parseUrl("MONGODB_URI", environment.MONGODB_URI);
    if (!["mongodb:", "mongodb+srv:"].includes(mongoUrl.protocol) || isLocalHostname(mongoUrl.hostname)) {
      throw new Error("Production MONGODB_URI must use a remote MongoDB host.");
    }

    const clientUrl = parseUrl("CLIENT_URL", environment.CLIENT_URL);
    if (clientUrl.protocol !== "https:" || isLocalHostname(clientUrl.hostname)) {
      throw new Error("Production CLIENT_URL must use a remote HTTPS origin.");
    }

    const mlServiceUrl = parseUrl("ML_SERVICE_URL", environment.ML_SERVICE_URL);
    if (mlServiceUrl.protocol !== "https:" || isLocalHostname(mlServiceUrl.hostname)) {
      throw new Error("Production ML_SERVICE_URL must use a remote HTTPS host.");
    }

    if (Buffer.byteLength(environment.ML_INTERNAL_SERVICE_KEY, "utf8") < 32) {
      throw new Error("ML_INTERNAL_SERVICE_KEY must contain at least 32 bytes in production.");
    }
    if (!path.isAbsolute(environment.RESUME_STORAGE_DIR)) {
      throw new Error("Production RESUME_STORAGE_DIR must be an absolute path on persistent storage.");
    }
  }

  return {
    host: environment.HOST || (production ? "0.0.0.0" : "127.0.0.1"),
    port,
    trustProxy
  };
}
