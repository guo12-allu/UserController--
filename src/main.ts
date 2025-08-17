import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { graphqlUploadExpress } from 'graphql-upload-minimal';
import { join } from 'path';
import * as express from 'express';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. 首先注册文件上传中间件（必须在最前面）
  app.use(
    graphqlUploadExpress({
      maxFileSize: 100 * 1024 * 1024, // 100MB
      maxFiles: 10,
    }),
  );

  // 2. 配置CORS
  app.enableCors({
    origin: ['http://localhost:5173'],
    credentials: true,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'apollo-require-preflight',
      'X-Requested-With',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    exposedHeaders: ['Authorization'],
  });

  // 3. 全局管道（放在最后）
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      // 对于GraphQL，建议禁用forbidNonWhitelisted
      forbidNonWhitelisted: false,
    }),
  );
  app.use('/uploads/temp', express.static(join(__dirname, '../uploads/temp')));
  await app.listen(3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}

void bootstrap();
