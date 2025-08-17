import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Skill } from './entities/skill.entity';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { User } from 'src/users/model/users.model';
import { PrismaService } from 'index';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  // 创建技能
  async create(createSkillDto: CreateSkillDto): Promise<Skill> {
    const existingSkill = await this.prisma.skill.findFirst({
      where: { name: createSkillDto.name },
    });
    if (existingSkill) {
      throw new ConflictException(`技能 "${createSkillDto.name}" 已存在`);
    }
    const { userIds, ...skillData } = createSkillDto;

    // 处理用户关联
    const userConnect =
      userIds && userIds.length > 0
        ? { connect: userIds.map((id) => ({ id })) }
        : undefined;

    // 显式指定类型，确保description可选
    const data: Prisma.SkillCreateInput = {
      ...skillData,
      users: userConnect,
    };

    return this.prisma.skill.create({
      data,
      include: { users: true },
    });
  }

  // 查询所有技能
  async getAllSkills(): Promise<Skill[] | null> {
    const skills = await this.prisma.skill.findMany({
      include: {
        users: true,
      },
    });
    return skills;
  }

  async findOne(id: number): Promise<Skill> {
    const skill = await this.prisma.skill.findUnique({
      where: { id },
      include: { users: true },
    });

    if (!skill) {
      throw new NotFoundException(`技能ID ${id} 不存在`);
    }

    return skill;
  }

  async findByUserId(userId: number): Promise<Skill[]> {
    return this.prisma.skill.findMany({
      where: { users: { some: { id: userId } } },
      include: { users: true },
    });
  }

  // 更新技能
  async update(id: number, updateSkillDto: UpdateSkillDto): Promise<Skill> {
    await this.findOne(id);

    const data: Prisma.SkillUpdateInput = {};

    if (updateSkillDto.name !== undefined) {
      data.name = updateSkillDto.name;
    }

    if (updateSkillDto.description !== undefined) {
      data.description = updateSkillDto.description;
    }

    // 确保 userIds 是数字数组
    if (updateSkillDto.userIds !== undefined) {
      // 转换确保是数字数组
      const userIds = updateSkillDto.userIds.map((id) => Number(id));

      // 验证用户存在性
      if (userIds.length > 0) {
        const userCount = await this.prisma.user.count({
          where: { id: { in: userIds } },
        });

        if (userCount !== userIds.length) {
          throw new NotFoundException('部分用户不存在');
        }
      }

      data.users = { set: userIds.map((id) => ({ id })) };
    }

    return this.prisma.skill.update({
      where: { id },
      data,
      include: { users: true },
    });
  }

  // 删除技能
  async remove(id: number): Promise<boolean> {
    await this.findOne(id);
    try {
      await this.prisma.skill.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  // 获取技能关联的用户
  async getUsersBySkill(skillId: number): Promise<User[]> {
    const skill = await this.findOne(skillId);
    return skill.users || [];
  }

  // 添加用户到技能
  async addUserToSkill(skillId: number, userId: number): Promise<Skill> {
    const parsedSkillId =
      typeof skillId === 'string' ? parseInt(skillId, 10) : skillId;
    const parsedUserId =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;
    return this.prisma.skill.update({
      where: { id: parsedSkillId },
      data: { users: { connect: { id: parsedUserId } } },
      include: { users: true },
    });
  }

  // 从技能移除用户
  async removeUserFromSkill(skillId: number, userId: number): Promise<Skill> {
    return this.prisma.skill.update({
      where: { id: skillId },
      data: { users: { disconnect: { id: userId } } },
      include: { users: true },
    });
  }
}
