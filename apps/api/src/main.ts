import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "@fastify/helmet";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: {
        level: process.env.LOG_LEVEL ?? "info",
        redact: ["req.headers.authorization", "req.body.password"],
      },
      genReqId: (req: { headers: Record<string, string | string[] | undefined> }) =>
        (req.headers["x-request-id"] as string) ??
        `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    })
  );

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  const allowedOrigins = (
    process.env.CORS_ORIGINS ?? "http://localhost:3000"
  )
    .split(",")
    .map((s) => s.trim());

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  app.enableShutdownHooks();
  app.setGlobalPrefix("api");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    })
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle("FLUTTER ARENA API")
    .setDescription("Production REST API for Flutter Arena (1M-user scale)")
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();
  const doc = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, doc);

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port, "0.0.0.0");
}
void bootstrap();
