import http from "k6/http";
import { check, sleep } from "k6";

// 30-minute soak test at 50% peak to detect memory/connection leaks
export const options = {
  vus: 500,
  duration: "30m",
  thresholds: {
    http_req_duration: ["p(95)<300"],
    http_req_failed: ["rate<0.005"],
  },
};

const BASE = __ENV.API_URL || "http://localhost:4000/api";

export default function () {
  const res = http.get(`${BASE}/health`);
  check(res, { "ok": (r) => r.status === 200 });
  sleep(1);
}
