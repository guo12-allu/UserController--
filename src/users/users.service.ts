import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PrismaService } from '../../index';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  private includeOptions = {
    unit: true,
    experiences: true,
    skills: true,
  };

  // 查询所有用户
  async getAllUser(
    page: number = 1,
    pageSize: number = 10,
  ): Promise<{ users: User[]; total: number }> {
    const numericPage = Number(page);
    const numericPageSize = Number(pageSize);

    // 校验分页参数有效性
    if (
      isNaN(numericPage) ||
      isNaN(numericPageSize) ||
      numericPage < 1 ||
      numericPageSize < 1
    ) {
      throw new HttpException('分页参数必须为正整数', HttpStatus.BAD_REQUEST);
    }

    const skip = (numericPage - 1) * numericPageSize;
    const take = numericPageSize;

    try {
      const [users, total] = await Promise.all([
        this.prismaService.user.findMany({
          skip,
          take,
          orderBy: { id: 'desc' },
          include: this.includeOptions,
        }),
        this.prismaService.user.count(),
      ]);

      return { users, total };
    } catch (error) {
      console.error('获取所有用户失败:', error);
      throw new HttpException(
        '获取用户列表失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // 按用户名查询用户
  async getUserByName(
    username: string,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<{ users: User[]; total: number }> {
    const numericPage = Number(page);
    const numericPageSize = Number(pageSize);

    if (
      isNaN(numericPage) ||
      isNaN(numericPageSize) ||
      numericPage < 1 ||
      numericPageSize < 1
    ) {
      throw new HttpException('分页参数必须为正整数', HttpStatus.BAD_REQUEST);
    }

    if (!username || username.trim() === '') {
      throw new HttpException('用户名不能为空', HttpStatus.BAD_REQUEST);
    }

    const skip = (numericPage - 1) * numericPageSize;
    const take = numericPageSize;

    try {
      const [users, total] = await Promise.all([
        this.prismaService.user.findMany({
          where: {
            username: {
              contains: username,
              mode: 'insensitive',
            },
          },
          skip,
          take,
          include: this.includeOptions,
          orderBy: { id: 'asc' },
        }),
        this.prismaService.user.count({
          where: {
            username: {
              contains: username,
              mode: 'insensitive',
            },
          },
        }),
      ]);

      return { users, total };
    } catch (error) {
      console.error(`按用户名${username}查询失败:`, error);
      throw new HttpException('查询用户失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 按UUID查询用户
  async getUserByUuid(
    uuid: string,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<{ users: User[]; total: number }> {
    const numericPage = Number(page);
    const numericPageSize = Number(pageSize);

    if (
      isNaN(numericPage) ||
      isNaN(numericPageSize) ||
      numericPage < 1 ||
      numericPageSize < 1
    ) {
      throw new HttpException('分页参数必须为正整数', HttpStatus.BAD_REQUEST);
    }

    if (!uuid || uuid.trim() === '') {
      throw new HttpException('UUID不能为空', HttpStatus.BAD_REQUEST);
    }

    const skip = (numericPage - 1) * numericPageSize;
    const take = numericPageSize;

    try {
      const [users, total] = await Promise.all([
        this.prismaService.user.findMany({
          where: {
            uuid: {
              contains: uuid,
              mode: 'insensitive',
            },
          },
          skip,
          take,
          include: this.includeOptions,
        }),
        this.prismaService.user.count({
          where: {
            uuid: {
              contains: uuid,
              mode: 'insensitive',
            },
          },
        }),
      ]);

      return { users, total };
    } catch (error) {
      console.error(`按UUID${uuid}查询失败:`, error);
      throw new HttpException('查询用户失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 创建用户
  async createUser(createUserDto: CreateUserDto): Promise<User> {
    if (!createUserDto.uuid || createUserDto.uuid.trim() === '') {
      throw new HttpException('UUID不能为空', HttpStatus.BAD_REQUEST);
    }
    if (!createUserDto.username || createUserDto.username.trim() === '') {
      throw new HttpException('用户名不能为空', HttpStatus.BAD_REQUEST);
    }
    if (!createUserDto.password || createUserDto.password.trim() === '') {
      throw new HttpException('密码不能为空', HttpStatus.BAD_REQUEST);
    }
    if (!createUserDto.phone || createUserDto.phone.trim() === '') {
      throw new HttpException('手机号不能为空', HttpStatus.BAD_REQUEST);
    }
    try {
      // 检查UUID唯一性
      const existingUser = await this.prismaService.user.findFirst({
        where: { uuid: createUserDto.uuid },
      });
      if (existingUser) {
        throw new HttpException('UUID已存在', HttpStatus.CONFLICT);
      }

      // 处理单位关联
      let unitRelation: Prisma.UserCreateInput['unit'] | undefined;
      if (createUserDto.unitId) {
        const numericUnitId = Number(createUserDto.unitId);
        if (isNaN(numericUnitId)) {
          throw new HttpException('单位ID必须为数字', HttpStatus.BAD_REQUEST);
        }

        const unit = await this.prismaService.unit.findUnique({
          where: { id: numericUnitId },
        });
        if (!unit) {
          throw new HttpException(
            `关联的单位不存在（ID: ${numericUnitId}）`,
            HttpStatus.NOT_FOUND,
          );
        }
        unitRelation = { connect: { id: numericUnitId } };
      }
      //处理技能关联
      // 创建用户
      let skillsRelation: Prisma.UserCreateInput['skills'] | undefined;
      if (createUserDto.skillIds && createUserDto.skillIds.length > 0) {
        // 1. 校验skillIds为有效数字
        const numericSkillIds = createUserDto.skillIds.map((id) => Number(id));
        const invalidIds = numericSkillIds.filter((id) => isNaN(id));
        if (invalidIds.length > 0) {
          throw new HttpException(
            `技能ID必须为数字，无效ID：${invalidIds.join(',')}`,
            HttpStatus.BAD_REQUEST,
          );
        }

        // 2. 检查技能是否存在
        const existingSkills = await this.prismaService.skill.findMany({
          where: { id: { in: numericSkillIds } },
          select: { id: true },
        });
        const existingSkillIds = existingSkills.map((skill) => skill.id);
        const nonExistingIds = numericSkillIds.filter(
          (id) => !existingSkillIds.includes(id),
        );
        if (nonExistingIds.length > 0) {
          throw new HttpException(
            `技能不存在：${nonExistingIds.join(',')}`,
            HttpStatus.NOT_FOUND,
          );
        }

        // 3. 构建技能关联（创建用户时连接已有技能）
        skillsRelation = {
          connect: numericSkillIds.map((skillId) => ({ id: skillId })),
        };
      }
      return this.prismaService.user.create({
        data: {
          uuid: createUserDto.uuid,
          username: createUserDto.username,
          password: createUserDto.password,
          phone: createUserDto.phone,
          gender: createUserDto.gender,
          age: createUserDto.age,
          address: createUserDto.address || null,
          isEnable: createUserDto.isEnable ?? true,
          unit: unitRelation,
          skills: skillsRelation,
        },
        include: this.includeOptions,
      });
    } catch (error) {
      console.error('创建用户失败:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      // 处理Prisma唯一约束错误
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (error.code === 'P2002') {
        throw new HttpException(
          '数据违反唯一约束（可能是手机号/用户名重复）',
          HttpStatus.CONFLICT,
        );
      }
      throw new HttpException('创建用户失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 更新用户
  async updateUser(id: number, updateDto: UpdateUserDto): Promise<User> {
    const numericId = Number(id);
    if (isNaN(numericId)) {
      throw new HttpException('用户ID必须为数字', HttpStatus.BAD_REQUEST);
    }

    // 检查用户是否存在
    const existingUser = await this.prismaService.user.findUnique({
      where: { id: numericId },
      include: { unit: true },
    });
    if (!existingUser) {
      throw new HttpException(
        `用户ID ${numericId} 不存在`,
        HttpStatus.NOT_FOUND,
      );
    }

    // 从 updateDto 中提取并排除不需要直接更新的字段
    const { unitId, skillIds, ...otherFields } = updateDto;
    let unitOperation: Prisma.UserUpdateInput['unit'] | undefined;
    let skillsOperation: Prisma.UserUpdateInput['skills'] | undefined;

    // 处理单位关联
    if (unitId !== undefined) {
      const numericUnitId = Number(unitId);

      if (isNaN(numericUnitId)) {
        throw new HttpException('单位ID必须为数字', HttpStatus.BAD_REQUEST);
      }

      if (numericUnitId === null) {
        // 断开单位关联
        unitOperation = { disconnect: true };
      } else {
        // 连接到新单位
        const unit = await this.prismaService.unit.findUnique({
          where: { id: numericUnitId },
        });

        if (!unit) {
          throw new HttpException(
            `单位ID ${numericUnitId} 不存在`,
            HttpStatus.NOT_FOUND,
          );
        }

        unitOperation = { connect: { id: numericUnitId } };
      }
    }

    // 处理技能关联
    if (skillIds !== undefined) {
      // 若skillIds为空数组，则移除所有技能关联
      if (skillIds.length === 0) {
        skillsOperation = { set: [] }; // 清空关联
      } else {
        // 校验skillIds为有效数字
        const numericSkillIds = skillIds.map((id) => Number(id));
        const invalidIds = numericSkillIds.filter((id) => isNaN(id));
        if (invalidIds.length > 0) {
          throw new HttpException(
            `技能ID必须为数字，无效ID：${invalidIds.join(',')}`,
            HttpStatus.BAD_REQUEST,
          );
        }

        // 检查技能是否存在
        const existingSkills = await this.prismaService.skill.findMany({
          where: { id: { in: numericSkillIds } },
          select: { id: true },
        });
        const existingSkillIds = existingSkills.map((skill) => skill.id);
        const nonExistingIds = numericSkillIds.filter(
          (id) => !existingSkillIds.includes(id),
        );
        if (nonExistingIds.length > 0) {
          throw new HttpException(
            `技能不存在：${nonExistingIds.join(',')}`,
            HttpStatus.NOT_FOUND,
          );
        }

        // 构建技能关联操作（替换现有技能关联）
        skillsOperation = {
          set: numericSkillIds.map((skillId) => ({ id: skillId })),
        };
      }
    }

    // 构建更新数据 - 明确类型定义解决类型不安全问题
    const updateData: Prisma.UserUpdateInput = {
      ...(otherFields as Prisma.UserUpdateInput),
      unit: unitOperation,
      skills: skillsOperation,
    };

    // 执行更新并返回结果
    return this.prismaService.user.update({
      where: { id: numericId },
      data: updateData,
      include: this.includeOptions,
    });
  }

  // 删除用户
  async deleteUser(
    id: number,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<{ deletedUser: User; updatedUsers: User[]; total: number }> {
    const numericId = Number(id);
    if (isNaN(numericId)) {
      throw new HttpException('用户ID必须为数字', HttpStatus.BAD_REQUEST);
    }

    try {
      // 检查用户是否存在
      const user = await this.prismaService.user.findUnique({
        where: { id: numericId },
        include: this.includeOptions,
      });
      if (!user) {
        throw new HttpException(
          `用户ID ${numericId} 不存在`,
          HttpStatus.NOT_FOUND,
        );
      }

      // 执行删除
      const deletedUser = await this.prismaService.user.delete({
        where: { id: numericId },
        include: this.includeOptions,
      });
      const skip = (page - 1) * pageSize;
      const [updatedUsers, total] = await Promise.all([
        this.prismaService.user.findMany({
          skip,
          take: pageSize,
          orderBy: { id: 'desc' },
          include: this.includeOptions,
        }),
        this.prismaService.user.count(),
      ]);
      return {
        deletedUser,
        updatedUsers,
        total,
      };
    } catch (error) {
      console.error(`删除用户ID=${id}失败:`, error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('删除用户失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
