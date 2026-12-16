const VALID_NODE_ENVS = new Set(["development", "test", "production"]);

/**
 * Parses a comma-separated CLIENT_URL string into normalized origin URLs.
 * @param {string} clientUrl
 * @returns {string[]}
 */
export const parseAllowedOrigins = (clientUrl) => {
  if (typeof clientUrl !== "string") {
    return [];
  }

  return clientUrl
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
};

const isValidHttpOrigin = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Validates required and optional backend environment variables.
 * @param {Record<string, string | undefined>} env
 * @returns {boolean}
 */
export const validateEnv = (env) => {
  const envMap = new Map(Object.entries(env ?? {}));
  const required = ["MONGO_URI", "CLIENT_URL"];

  const missing = required.filter((key) => {
    const value = envMap.get(key);
    return typeof value !== "string" || !value.trim();
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing environment variables: ${missing.join(", ")}`
    );
  }

  const mongoUri = envMap.get("MONGO_URI").trim();
  if (!mongoUri.startsWith("mongodb://") && !mongoUri.startsWith("mongodb+srv://")) {
    throw new Error(
      "Invalid MONGO_URI: must start with mongodb:// or mongodb+srv://"
    );
  }

  const origins = parseAllowedOrigins(envMap.get("CLIENT_URL"));
  if (origins.length === 0 || origins.some((origin) => !isValidHttpOrigin(origin))) {
    throw new Error(
      "Invalid CLIENT_URL: must contain valid http:// or https:// origin(s)"
    );
  }

  const rawPort = envMap.get("PORT");
  if (typeof rawPort === "string" && rawPort.trim()) {
    const port = Number(rawPort.trim());
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(
        "Invalid PORT: must be an integer between 1 and 65535"
      );
    }
  }

  const nodeEnv = envMap.get("NODE_ENV");
  if (typeof nodeEnv === "string" && nodeEnv.trim() && !VALID_NODE_ENVS.has(nodeEnv.trim())) {
    throw new Error(
      "Invalid NODE_ENV: must be development, test, or production"
    );
  }

  return true;
};
