import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'index';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { Experience } from './model/experience.model';
import { User } from 'src/users/model/users.model';

@Injectable()
export class ExperienceService {
  constructor(private readonly prisma: PrismaService) {}

  // 创建社会经历
  async createExperience(
    createExperienceDto: CreateExperienceDto,
  ): Promise<Experience> {
    // 验证用户是否存在
    const userId =
      typeof createExperienceDto.userId === 'string'
        ? parseInt(createExperienceDto.userId, 10)
        : createExperienceDto.userId;

    const userExists = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!userExists) {
      throw new NotFoundException(
        `用户ID ${createExperienceDto.userId} 不存在`,
      );
    }

    return this.prisma.experience.create({
      data: {
        ...createExperienceDto,
        userId,
      },
      include: { user: true },
    });
  }

  // 查询所有社会经历
  async findAllExperience(): Promise<Experience[]> {
    return this.prisma.experience.findMany({
      include: { user: true },
    });
  }

  // 根据ID查询社会经历
  async findExperienceById(id: number | string): Promise<Experience> {
    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;

    const experience = await this.prisma.experience.findUnique({
      where: { id: numericId },
      include: { user: true },
    });

    if (!experience) {
      throw new NotFoundException(`社会经历 ID ${id} 不存在`);
    }

    return experience;
  }

  // 根据用户ID查询社会经历
  async findExperienceByUserId(userId: number | string): Promise<Experience[]> {
    const numericUserId =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    return this.prisma.experience.findMany({
      where: { userId: numericUserId },
      include: { user: true },
    });
  }

  // 更新社会经历
  async update(
    id: number | string,
    updateExperienceDto: UpdateExperienceDto,
  ): Promise<Experience> {
    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;

    await this.findExperienceById(numericId);

    return this.prisma.experience.update({
      where: { id: numericId },
      data: updateExperienceDto,
      include: { user: true },
    });
  }

  // 为用户添加已有经历
  async addExistingExperienceToUser(
    userId: number | string,
    experienceId: number | string,
  ): Promise<User | null> {
    // 转换用户ID为数字
    const numericUserId =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    // 转换经历ID为数字
    const numericExperienceId =
      typeof experienceId === 'string'
        ? parseInt(experienceId, 10)
        : experienceId;

    // 验证用户存在
    const user = await this.prisma.user.findUnique({
      where: { id: numericUserId },
    });

    if (!user) {
      throw new NotFoundException(`用户ID ${userId} 不存在`);
    }

    // 验证经历存在
    const experience = await this.prisma.experience.findUnique({
      where: { id: numericExperienceId },
    });

    if (!experience) {
      throw new NotFoundException(`经历ID ${experienceId} 不存在`);
    }

    // 更新经历的用户关联
    await this.prisma.experience.update({
      where: { id: numericExperienceId },
      data: { userId: numericUserId },
    });

    // 返回更新后的用户（包含最新经历）
    return this.prisma.user.findUnique({
      where: { id: numericUserId },
      include: { experiences: true },
    });
  }

  // 删除社会经历
  async remove(id: number | string): Promise<boolean> {
    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;

    await this.findExperienceById(numericId); // 检查是否存在

    try {
      await this.prisma.experience.delete({ where: { id: numericId } });
      return true;
    } catch (error) {
      console.error('删除经历失败:', error);
      return false;
    }
  }
}
