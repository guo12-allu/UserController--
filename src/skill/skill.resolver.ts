import { Resolver, Query, Mutation, Args, ID, Int } from '@nestjs/graphql';
import { Skill } from './entities/skill.entity';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { User } from 'src/users/model/users.model';
import { SkillsService } from './skill.service';
import { GraphQLError } from 'graphql';
import { BadRequestException, HttpException } from '@nestjs/common';

@Resolver(() => Skill)
export class SkillsResolver {
  constructor(private readonly skillsService: SkillsService) {}

  // 查询用户拥有的技能
  @Query(() => [Skill])
  getSkillsByUser(
    @Args('userId', { type: () => Int }) userId: number,
  ): Promise<Skill[]> {
    return this.skillsService.findByUserId(userId);
  }

  // 根据ID查询技能
  @Query(() => Skill)
  getSkillById(@Args('id', { type: () => Int }) id: number): Promise<Skill> {
    return this.skillsService.findOne(id);
  }

  // 查询所有技能
  @Query(() => [Skill])
  getAllSkills(): Promise<Skill[] | null> {
    return this.skillsService.getAllSkills();
  }

  // 创建技能
  @Mutation(() => Skill)
  createSkill(
    @Args('createSkillDto') createSkillDto: CreateSkillDto,
  ): Promise<Skill> {
    return this.skillsService.create(createSkillDto);
  }

  // 更新技能
  @Mutation(() => Skill)
  async updateSkill(
    @Args('id', { type: () => ID }) id: string,
    @Args('updateSkillDto') updateSkillDto: UpdateSkillDto,
  ): Promise<Skill> {
    try {
      const numericId = parseInt(id, 10);
      if (isNaN(numericId)) {
        throw new BadRequestException(`无效的技能ID: ${id}`);
      }

      return this.skillsService.update(numericId, updateSkillDto);
    } catch (error) {
      console.error('技能更新失败:', {
        id,
        dto: updateSkillDto,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        error: error.response || error.message,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        stack: error.stack,
      });

      // 转换NestJS异常为GraphQL错误
      if (error instanceof HttpException) {
        throw new GraphQLError(error.message, {
          extensions: {
            code: 'SKILL_UPDATE_ERROR',
            status: error.getStatus(),
          },
        });
      }

      throw new GraphQLError('技能更新失败', {
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      });
    }
  }
  // 删除技能
  @Mutation(() => Boolean, { name: 'deleteSkill' })
  deleteSkill(@Args('id', { type: () => ID }) id: number): Promise<boolean> {
    return this.skillsService.remove(id);
  }

  // 获取技能关联的用户
  @Query(() => [User], { name: 'usersBySkill' })
  getUsersBySkill(
    @Args('skillId', { type: () => ID }) skillId: number,
  ): Promise<User[]> {
    return this.skillsService.getUsersBySkill(skillId);
  }

  // 添加用户到技能
  @Mutation(() => Skill)
  addUserToSkill(
    @Args('skillId', { type: () => ID }) skillId: number,
    @Args('userId', { type: () => ID }) userId: number,
  ): Promise<Skill> {
    return this.skillsService.addUserToSkill(skillId, userId);
  }

  // 从技能移除用户
  @Mutation(() => Skill)
  removeUserFromSkill(
    @Args('skillId', { type: () => ID }) skillId: number,
    @Args('userId', { type: () => ID }) userId: number,
  ): Promise<Skill> {
    return this.skillsService.removeUserFromSkill(skillId, userId);
  }
}
