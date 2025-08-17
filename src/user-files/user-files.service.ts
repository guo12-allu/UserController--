/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// src/user-file/user-file.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'index';
import { CreateUserFileDto } from './dto/create-user-file.dto';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { UserFileResponseDto } from './dto/user-file-responsse.dto';

@Injectable()
export class UserFileService {
  constructor(private prisma: PrismaService) {}

  async uploadFile(
    createUserFileDto: CreateUserFileDto,
  ): Promise<UserFileResponseDto> {
    const { name, type, base64Content, userId } = createUserFileDto;

    // 解码base64内容
    const fileBuffer = Buffer.from(base64Content, 'base64');
    const size = fileBuffer.length;

    // 生成唯一文件名
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    const fileId = uuidv4();
    const ext = name.split('.').pop() || '';
    const fileName = `${fileId}.${ext}`;

    // 定义文件存储路径
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, fileName);

    // 保存文件到本地
    fs.writeFileSync(filePath, fileBuffer);

    // 保存文件信息到数据库
    const file = await this.prisma.userFile.create({
      data: {
        name,
        size,
        type,
        url: `/uploads/${fileName}`,
        userId,
      },
    });

    return file;
  }

  async getUserFiles(userId: number): Promise<UserFileResponseDto[]> {
    return this.prisma.userFile.findMany({
      where: {
        userId,
      },
      orderBy: {
        uploadTime: 'desc',
      },
    });
  }

  // src/user-file/user-file.service.ts
  async deleteFile(id: string, userId: number): Promise<boolean> {
    // 新增userId参数用于验证
    const file = await this.prisma.userFile.findUnique({
      where: { id },
    });

    // 验证文件是否存在且属于当前用户（关键：防止越权删除）
    if (!file) {
      throw new Error(`文件不存在：${id}`);
    }
    if (file.userId !== userId) {
      throw new Error('无权删除该文件');
    }

    try {
      // 删除本地文件（容错处理：文件不存在也继续删除数据库记录）
      const filePath = path.join(__dirname, '../../', file.url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      } else {
        console.warn(`本地文件不存在，仍将删除数据库记录：${filePath}`);
      }

      // 删除数据库记录
      await this.prisma.userFile.delete({ where: { id } });
      return true; // 返回删除成功标识
    } catch (error) {
      console.error('删除文件失败', error);
      throw new Error(`删除文件失败：${(error as Error).message}`);
    }
  }
  async downloadFile(id: string, userId: number) {
    // 1. 验证文件存在
    const file = await this.prisma.userFile.findUnique({
      where: { id },
    });

    if (!file) {
      throw new Error('文件不存在');
    }

    // 2. 验证用户权限
    if (file.userId !== userId) {
      throw new Error('无权访问此文件');
    }

    // 3. 读取文件
    const filePath = path.join(
      __dirname,
      '../../uploads',
      file.url.replace('/uploads/', ''),
    );

    if (!fs.existsSync(filePath)) {
      throw new Error('文件不存在于服务器');
    }

    return {
      buffer: fs.readFileSync(filePath),
      filename: file.name,
      mimeType: file.type || 'application/octet-stream',
    };
  }
}
