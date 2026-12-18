import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "1m", target: 200 },
    { duration: "3m", target: 1000 },
    { duration: "1m", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<300"],
    http_req_failed: ["rate<0.005"],
  },
};

const BASE = __ENV.API_URL || "http://localhost:4000/api";

export default function () {
  const health = http.get(`${BASE}/health`);
  check(health, { "health 200": (r) => r.status === 200 });

  const email = `load_${__VU}_${__ITER}@flutterarena.dev`;
  const signup = http.post(
    `${BASE}/auth/signup`,
    JSON.stringify({ email, password: "Password123!", name: "Load User" }),
    { headers: { "Content-Type": "application/json" } }
  );
  const token = signup.json("accessToken");
  if (!token) return;

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const roadmap = http.get(`${BASE}/roadmap`, { headers });
  check(roadmap, { "roadmap 200": (r) => r.status === 200 });

  const lb = http.get(`${BASE}/leaderboard?scope=global`, { headers });
  check(lb, { "leaderboard 200": (r) => r.status === 200 });

  const submit = http.post(
    `${BASE}/practice/submit`,
    JSON.stringify({
      idempotencyKey: `k6-${__VU}-${__ITER}`,
      questionId: "q-vt-1",
      topicId: "dart-variables-types",
      submittedAnswer: "const",
      selectedIndex: 2,
    }),
    { headers }
  );
  check(submit, { "practice 201": (r) => r.status === 201 });

  sleep(0.5);
}
