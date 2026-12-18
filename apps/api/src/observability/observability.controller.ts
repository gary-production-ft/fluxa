import { Controller, Get, Header, HttpStatus, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { collectDefaultMetrics, Counter, Histogram, Registry } from "prom-client";
import { PrismaService } from "../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";

const registry = new Registry();
collectDefaultMetrics({ register: registry });

export const httpRequestsTotal = new Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status"],
  registers: [registry],
});

export const practiceAttemptsTotal = new Counter({
  name: "practice_attempts_total",
  help: "Total practice question attempts",
  labelNames: ["correct"],
  registers: [registry],
});

export const httpDurationHistogram = new Histogram({
  name: "http_request_duration_ms",
  help: "HTTP request duration in ms",
  buckets: [10, 25, 50, 100, 200, 300, 500, 1000],
  registers: [registry],
});

@ApiTags("observability")
@Controller()
export class ObservabilityController {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService
  ) {}

  @Get("health")
  health() {
    return { status: "ok", timestamp: new Date().toISOString() };
  }

  @Get("ready")
  async ready(@Res({ passthrough: true }) res: { status: (code: number) => void }) {
    let dbOk = false;
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      dbOk = true;
    } catch {
      dbOk = false;
    }

    const redisOk = this.redis.isHealthy();
    if (!dbOk) {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }

    return {
      status: dbOk ? "ready" : "degraded",
      postgres: dbOk ? "up" : "down",
      redis: redisOk ? "up" : "degraded_fallback",
    };
  }

  @Get("metrics")
  @Header("Content-Type", registry.contentType)
  async metrics() {
    return registry.metrics();
  }
}
