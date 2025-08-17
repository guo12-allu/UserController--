// src/user-file/user-file.module.ts
import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { UserFileService } from './user-files.service'; // 注意：服务文件名若为 user-file.service.ts，需修正为 ./user-file.service
import { UserFileResolver } from './user-files.resolver'; // 同理：若解析器文件为 user-file.resolver.ts，需修正路径
import { PrismaService } from 'index'; // 修正 PrismaService 路径（假设在 src/prisma 目录）
import * as express from 'express';
import { join } from 'path';
import { UserFileController } from './user-files.controller';

@Module({
  providers: [
    UserFileResolver,
    UserFileService,
    PrismaService,
    UserFileController,
  ],
  exports: [UserFileService],
})
export class UserFileModule {
  // 改用 express 原生静态服务，避免 ServeStaticModule 的依赖冲突
  configure(consumer: MiddlewareConsumer) {
    consumer
      // 静态文件目录：指向项目根目录下的 uploads 文件夹
      .apply(express.static(join(__dirname, '../../uploads')))
      // 路由路径：使用命名通配符 *filename，符合 path-to-regexp 语法要求
      .forRoutes({ path: 'uploads/*filename', method: RequestMethod.GET });
  }
}
