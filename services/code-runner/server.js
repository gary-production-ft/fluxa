const http = require("node:http");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT || 4001);
const MAX_CONCURRENCY = Number(process.env.MAX_CONCURRENCY || 2);
const MAX_QUEUE = Number(process.env.MAX_QUEUE || 20);
const TIMEOUT_MS = Number(process.env.EXEC_TIMEOUT_MS || 5000);
const MAX_OUTPUT_BYTES = 32 * 1024;
const MAX_CODE_BYTES = 16 * 1024;

const FORBIDDEN_PATTERNS = [
  /import\s+['"]dart:io['"]/,
  /import\s+['"]dart:ffi['"]/,
  /import\s+['"]dart:isolate['"]/,
  /\bProcess\./,
  /\bSocket\./,
  /\bServerSocket\./,
  /\bHttpClient\b/,
];

let activeCount = 0;
const queue = [];

function validateUserCode(code) {
  if (!code || typeof code !== "string") {
    return "Missing code payload.";
  }
  if (Buffer.byteLength(code, "utf8") > MAX_CODE_BYTES) {
    return "Code exceeds 16 KB limit.";
  }
  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.test(code)) {
      return `Blocked restricted API usage (${pat.source}).`;
    }
  }
  return null;
}

function runNext() {
  if (activeCount >= MAX_CONCURRENCY || queue.length === 0) return;
  const job = queue.shift();
  activeCount += 1;
  executeDart(job.code)
    .then(job.resolve)
    .catch(job.reject)
    .finally(() => {
      activeCount -= 1;
      runNext();
    });
}

function enqueue(code) {
  return new Promise((resolve, reject) => {
    if (queue.length >= MAX_QUEUE) {
      const err = new Error("Runner queue saturated. Retry shortly.");
      err.statusCode = 429;
      reject(err);
      return;
    }
    queue.push({ code, resolve, reject });
    runNext();
  });
}

async function executeDart(code) {
  const id = crypto.randomBytes(8).toString("hex");
  const workDir = path.join(os.tmpdir(), `dart-job-${id}`);
  const filePath = path.join(workDir, "main.dart");

  await fs.mkdir(workDir, { recursive: true });
  await fs.writeFile(filePath, code, "utf8");

  return new Promise((resolve) => {
    const isWin = process.platform === "win32";
    const child = spawn(isWin ? "dart.bat" : "dart", ["run", filePath], {
      cwd: workDir,
      shell: isWin,
      env: { PATH: process.env.PATH, HOME: workDir, USERPROFILE: workDir },
    });

    let stdout = "";
    let stderr = "";
    let killed = false;

    const timer = setTimeout(() => {
      killed = true;
      if (isWin && child.pid) {
        spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
          stdio: "ignore",
        });
      } else {
        child.kill("SIGKILL");
      }
    }, TIMEOUT_MS);

    child.stdout.on("data", (chunk) => {
      if (stdout.length < MAX_OUTPUT_BYTES) {
        stdout += chunk
          .toString("utf8")
          .slice(0, MAX_OUTPUT_BYTES - stdout.length);
      }
    });

    child.stderr.on("data", (chunk) => {
      if (stderr.length < MAX_OUTPUT_BYTES) {
        stderr += chunk
          .toString("utf8")
          .slice(0, MAX_OUTPUT_BYTES - stderr.length);
      }
    });

    child.on("close", async (exitCode) => {
      clearTimeout(timer);
      await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
      if (killed) {
        resolve({
          ok: false,
          stdout,
          stderr: `Execution timed out (${TIMEOUT_MS}ms limit).`,
          exitCode: 124,
        });
        return;
      }
      resolve({
        ok: exitCode === 0,
        stdout,
        stderr,
        exitCode: exitCode ?? 1,
      });
    });

    child.on("error", async (err) => {
      clearTimeout(timer);
      await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
      resolve({
        ok: false,
        stdout: "",
        stderr: err.message,
        exitCode: 1,
      });
    });
  });
}

function createRunnerServer() {
  return http.createServer((req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({ ok: true, activeCount, queued: queue.length })
      );
      return;
    }

    if (req.method === "POST" && req.url === "/execute") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString("utf8");
        if (body.length > MAX_CODE_BYTES + 2048) {
          req.destroy();
        }
      });
      req.on("end", async () => {
        try {
          const parsed = JSON.parse(body || "{}");
          const code = String(parsed.code || "");
          const errMsg = validateUserCode(code);
          if (errMsg) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, stdout: "", stderr: errMsg }));
            return;
          }
          const result = await enqueue(code);
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify(result));
        } catch (err) {
          const status = err && err.statusCode === 429 ? 429 : 503;
          res.writeHead(status, {
            "Content-Type": "application/json",
            "Retry-After": "5",
          });
          res.end(
            JSON.stringify({
              ok: false,
              stdout: "",
              stderr:
                err instanceof Error ? err.message : "Runner unavailable",
            })
          );
        }
      });
      return;
    }

    res.writeHead(404);
    res.end();
  });
}

if (require.main === module) {
  const server = createRunnerServer();
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Dart code-runner listening on port ${PORT}`);
  });
}

module.exports = { createRunnerServer, validateUserCode, executeDart };
