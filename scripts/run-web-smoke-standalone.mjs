import { spawn } from "node:child_process";

const baseUrl = process.argv[2] ?? "http://localhost:8888";
const devProc = spawn("pnpm", ["dev:web"], {
  cwd: process.cwd(),
  env: process.env,
  stdio: ["ignore", "pipe", "pipe"],
});

let ready = false;
let stdoutBuffer = "";
let stderrBuffer = "";

function cleanup(code = 0) {
  if (!devProc.killed) {
    devProc.kill("SIGTERM");
  }
  process.exitCode = code;
}

async function runSmoke() {
  const smokeProc = spawn("pnpm", ["smoke:web", baseUrl], {
    cwd: process.cwd(),
    env: process.env,
    stdio: "inherit",
  });

  smokeProc.on("exit", (code) => {
    cleanup(code ?? 1);
  });
}

function onData(chunk, target) {
  const text = chunk.toString();
  if (target === "stdout") {
    stdoutBuffer += text;
    process.stdout.write(text);
  } else {
    stderrBuffer += text;
    process.stderr.write(text);
  }

  if (!ready && (stdoutBuffer.includes("Ready in") || stdoutBuffer.includes("http://localhost:8888"))) {
    ready = true;
    runSmoke().catch((error) => {
      console.error(`Standalone smoke failed: ${error instanceof Error ? error.message : String(error)}`);
      cleanup(1);
    });
  }
}

devProc.stdout.on("data", (chunk) => onData(chunk, "stdout"));
devProc.stderr.on("data", (chunk) => onData(chunk, "stderr"));

devProc.on("exit", (code) => {
  if (!ready) {
    console.error(`dev:web exited before ready. code=${code ?? 1}`);
    if (stdoutBuffer) {
      console.error(stdoutBuffer);
    }
    if (stderrBuffer) {
      console.error(stderrBuffer);
    }
    process.exitCode = code ?? 1;
  }
});

setTimeout(() => {
  if (!ready) {
    console.error("Timed out waiting for dev:web to become ready.");
    cleanup(1);
  }
}, 30000);
