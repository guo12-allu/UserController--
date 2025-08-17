import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { ExperienceService } from './experience.service';
import { Experience } from './model/experience.model';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { User } from 'src/users/model/users.model';

@Resolver(() => Experience)
export class ExperienceResolver {
  constructor(private readonly experienceService: ExperienceService) {}

  // 创建社会经历
  @Mutation(() => Experience)
  async createExperience(
    @Args('input') createExperienceDto: CreateExperienceDto,
  ): Promise<Experience> {
    return this.experienceService.createExperience(createExperienceDto);
  }

  // 查询所有社会经历
  @Query(() => [Experience])
  async findAllExperience() {
    return this.experienceService.findAllExperience();
  }

  // 根据ID查询社会经历
  @Query(() => Experience)
  async findExperienceById(@Args('id', { type: () => ID }) id: number) {
    return this.experienceService.findExperienceById(id);
  }

  // 为用户添加已有经历
  @Mutation(() => User)
  async addExistingExperienceToUser(
    @Args('userId', { type: () => ID }) userId: number,
    @Args('experienceId', { type: () => ID }) experienceId: number, // 修正参数名
  ): Promise<User | null> {
    return this.experienceService.addExistingExperienceToUser(
      userId,
      experienceId,
    );
  }

  // 根据用户ID查询社会经历
  @Query(() => [Experience])
  async findExperienceByUserId(
    @Args('userId', { type: () => ID }) userId: number,
  ): Promise<Experience[]> {
    return this.experienceService.findExperienceByUserId(userId);
  }

  // 更新社会经历
  @Mutation(() => Experience)
  async updateExperience(
    @Args('id', { type: () => ID }) id: number,
    @Args('input') updateExperienceDto: UpdateExperienceDto,
  ) {
    return this.experienceService.update(id, updateExperienceDto);
  }

  // 删除社会经历
  @Mutation(() => Boolean)
  async deleteExperience(@Args('id', { type: () => ID }) id: number) {
    return this.experienceService.remove(id);
  }
}
