import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

async function startServer() {
  if (process.env.MONGODB_URI) {
    await connectDatabase();
  } else {
    console.info("MONGODB_URI is not set; starting without a database connection.");
  }

  app.listen(port, "127.0.0.1", () => {
    console.info(`HireSense API listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the HireSense API:", error);
  process.exitCode = 1;
});
