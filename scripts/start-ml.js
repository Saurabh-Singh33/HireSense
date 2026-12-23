import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const mlEnginePath = resolve(projectRoot, "ml-engine");
const localPython = process.platform === "win32"
  ? resolve(mlEnginePath, ".venv", "Scripts", "python.exe")
  : resolve(mlEnginePath, ".venv", "bin", "python");
const python = existsSync(localPython) ? localPython : (process.env.PYTHON || "python");

const child = spawn(python, ["-m", "app"], {
  cwd: mlEnginePath,
  stdio: "inherit",
  shell: process.platform === "win32" && !existsSync(localPython)
});

child.on("error", (error) => {
  console.error(`Unable to start the ML service with "${python}": ${error.message}`);
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exitCode = code ?? 1;
});
