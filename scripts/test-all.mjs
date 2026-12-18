import { spawnSync } from "node:child_process";

const checks = [
  { name: "Contracts Codegen", cmd: "node", args: ["scripts/generate-contracts.mjs"], cwd: "." },
  { name: "API Typecheck", cmd: "npm", args: ["run", "typecheck"], cwd: "apps/api" },
  { name: "API Unit Tests", cmd: "npm", args: ["test"], cwd: "apps/api" },
  { name: "API E2E Tests", cmd: "npm", args: ["run", "test:e2e"], cwd: "apps/api" },
  { name: "API Build", cmd: "npm", args: ["run", "build"], cwd: "apps/api" },
  { name: "Code-Runner Adversarial", cmd: "node", args: ["services/code-runner/adversarial.test.mjs"], cwd: "." },
  { name: "Flutter Analyze", cmd: "flutter", args: ["analyze"], cwd: "apps/mobile" },
  { name: "Flutter Tests", cmd: "flutter", args: ["test"], cwd: "apps/mobile" },
  { name: "Web Admin Typecheck", cmd: "npm", args: ["run", "typecheck"], cwd: "." },
  { name: "Web Admin Lint", cmd: "npm", args: ["run", "lint"], cwd: "." },
];

const results = [];
let failed = false;

for (const c of checks) {
  console.log(`\n=== Running: ${c.name} ===`);
  const res = spawnSync(c.cmd, c.args, {
    cwd: c.cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  const ok = res.status === 0;
  if (!ok) failed = true;
  results.push({ Check: c.name, Status: ok ? "PASS" : "FAIL" });
}

console.log("\n=== FLUTTER ARENA TEST-ALL SUMMARY ===");
console.table(results);
process.exit(failed ? 1 : 0);
