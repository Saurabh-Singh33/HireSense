import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { validateServerEnvironment } from "./config/environment.js";

const { host, port, trustProxy } = validateServerEnvironment();
app.set("trust proxy", trustProxy);

async function startServer() {
  await connectDatabase();

  app.listen(port, host, () => {
    console.info(`HireSense API listening on ${host}:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the HireSense API:", error);
  process.exitCode = 1;
});
