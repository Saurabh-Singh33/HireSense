import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}
if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 bytes.");
}

async function startServer() {
  await connectDatabase();

  app.listen(port, "127.0.0.1", () => {
    console.info(`HireSense API listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the HireSense API:", error);
  process.exitCode = 1;
});
