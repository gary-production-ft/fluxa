import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private healthy = false;

  constructor(private config: ConfigService) {
    const url = this.config.get<string>("REDIS_URL");
    if (!url || this.config.get<string>("NODE_ENV") === "test") {
      return;
    }

    try {
      this.client = new Redis(url, {
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        lazyConnect: true,
      });
      this.client.on("ready", () => {
        this.healthy = true;
      });
      this.client.on("error", (err) => {
        this.healthy = false;
        this.logger.warn(`Redis degraded (fallback active): ${err.message}`);
      });
      void this.client.connect().catch(() => {
        this.healthy = false;
      });
    } catch {
      this.healthy = false;
    }
  }

  isHealthy(): boolean {
    return this.healthy && this.client !== null;
  }

  async getJson<T>(key: string): Promise<T | null> {
    if (!this.isHealthy() || !this.client) return null;
    try {
      const raw = await this.client.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  async setJson(key: string, value: unknown, ttlSeconds = 120): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      await this.client.set(key, JSON.stringify(value), "EX", ttlSeconds);
    } catch {
      // graceful degradation
    }
  }

  async incrVersion(namespace: string): Promise<number> {
    if (!this.isHealthy() || !this.client) return 1;
    try {
      return await this.client.incr(`ver:${namespace}`);
    } catch {
      return 1;
    }
  }

  async getVersion(namespace: string): Promise<number> {
    if (!this.isHealthy() || !this.client) return 1;
    try {
      const v = await this.client.get(`ver:${namespace}`);
      return v ? Number(v) : 1;
    } catch {
      return 1;
    }
  }

  async zaddScore(key: string, score: number, member: string): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      await this.client.zadd(key, score, member);
    } catch {
      // graceful degradation
    }
  }

  async zrevrangeWithScores(
    key: string,
    start = 0,
    stop = 49
  ): Promise<Array<{ member: string; score: number }>> {
    if (!this.isHealthy() || !this.client) return [];
    try {
      const raw = await this.client.zrevrange(key, start, stop, "WITHSCORES");
      const out: Array<{ member: string; score: number }> = [];
      for (let i = 0; i < raw.length; i += 2) {
        out.push({ member: raw[i], score: Number(raw[i + 1]) });
      }
      return out;
    } catch {
      return [];
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit().catch(() => {});
    }
  }
}
