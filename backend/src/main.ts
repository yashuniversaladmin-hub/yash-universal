import 'reflect-metadata';
import 'dotenv/config';
import { ForbiddenException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser = require('cookie-parser');
import { NextFunction, Request, Response } from 'express';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { AppModule } from './app.module';
import { getAllowedOrigins } from './shared/origin.validation';

async function bootstrap() {
  const secret = process.env.AUTH_JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_JWT_SECRET must be set to at least 32 characters.');
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL must be set.');
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    next();
  });

  const origins = [
    ...getAllowedOrigins('ADMIN_ORIGIN', 'http://localhost:3002'),
    ...getAllowedOrigins('CUSTOMER_ORIGIN', 'http://localhost:3001,http://localhost:3101'),
  ];

  app.enableCors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new ForbiddenException(`Origin ${origin} is not allowed by CORS.`), false);
    },
    credentials: true,
  });
  app.use(cookieParser());
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  app.useStaticAssets(join(process.cwd(), process.env.UPLOADS_DIR ?? 'uploads'), {
    prefix: '/uploads/',
  });

  const docs = new DocumentBuilder()
    .setTitle('Yash Universal Product Management API')
    .setDescription('Customer accounts, orders, membership rewards, catalog, inventory and audit APIs.')
    .setVersion('1.0.0')
    .addCookieAuth('access_token')
    .build();
  if (process.env.NODE_ENV !== 'production') {
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, docs));
  }

  const uploadsDir = join(process.cwd(), process.env.UPLOADS_DIR ?? 'uploads');
  await mkdir(uploadsDir, { recursive: true });

  await app.listen(Number(process.env.PORT ?? 3003), '0.0.0.0');
}

void bootstrap();
