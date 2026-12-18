import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createRunnerServer } = require("./server.js");

async function postExecute(baseUrl, code) {
  const res = await fetch(`${baseUrl}/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  return { status: res.status, body: await res.json() };
}

async function run() {
  process.env.EXEC_TIMEOUT_MS = "1500";
  const server = createRunnerServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Valid Dart execution
    const okRes = await postExecute(
      baseUrl,
      "void main() { print(100 * 2); }"
    );
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.ok, true);
    assert.equal(okRes.body.stdout.trim(), "200");
    console.log("PASS: Valid Dart code executed");

    // 2. Blocks dart:io file/network access
    const ioRes = await postExecute(
      baseUrl,
      "import 'dart:io'; void main() { print(File('/etc/passwd').readAsStringSync()); }"
    );
    assert.equal(ioRes.status, 400);
    assert.equal(ioRes.body.ok, false);
    console.log("PASS: Blocked dart:io access");

    // 3. Blocks dart:isolate fork bomb attempt
    const isoRes = await postExecute(
      baseUrl,
      "import 'dart:isolate'; void main() { Isolate.spawn((_) {}, null); }"
    );
    assert.equal(isoRes.status, 400);
    assert.equal(isoRes.body.ok, false);
    console.log("PASS: Blocked dart:isolate fork bomb");

    // 4. Contains infinite loop via timeout
    const loopRes = await postExecute(
      baseUrl,
      "void main() { while (true) {} }"
    );
    assert.equal(loopRes.status, 200);
    assert.equal(loopRes.body.ok, false);
    assert.match(loopRes.body.stderr, /timed out/i);
    console.log("PASS: Contained infinite loop via timeout");

    // 5. Caps huge stdout output
    const spamRes = await postExecute(
      baseUrl,
      "void main() { for (var i = 0; i < 10000; i++) print('SPAM_' * 20); }"
    );
    assert.equal(spamRes.status, 200);
    assert.ok(spamRes.body.stdout.length <= 32 * 1024);
    console.log("PASS: Capped huge stdout <= 32 KB");

    // 6. Rejects oversized code payload (>16 KB)
    const bigRes = await postExecute(baseUrl, "a".repeat(17000));
    assert.equal(bigRes.status, 400);
    console.log("PASS: Rejected oversized payload");
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
