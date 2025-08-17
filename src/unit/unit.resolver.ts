import { Resolver, Query, Mutation, Args, ID, Int } from '@nestjs/graphql';
import { UnitService } from './unit.service';
import { Unit } from './entities/unit.entity';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import { BatchImportResult } from './dto/import-result.dto';

// import { Validator } from 'class-validator';

@Resolver(() => Unit)
export class UnitResolver {
  constructor(
    private readonly unitService: UnitService,
    // private readonly validator: Validator,
  ) {}

  // 创建单位
  @Mutation(() => Unit)
  async createUnit(@Args('createUnitDto') createUnitDto: CreateUnitDto) {
    return this.unitService.createUnit(createUnitDto);
  }

  // 查询所有单位
  @Query(() => [Unit])
  async findAllUnit() {
    return this.unitService.findAllUnit();
  }

  // 根据ID查询单位
  @Query(() => Unit)
  async findOneUnit(@Args('id', { type: () => ID }) id: number) {
    return this.unitService.findOneUnit(id);
  }

  // 更新单位
  @Mutation(() => Unit)
  async updateUnit(
    @Args('id', { type: () => Int }) id: number,
    @Args('updateUnitDto') updateUnitDto: UpdateUnitDto,
  ) {
    return this.unitService.updateUnit(id, updateUnitDto);
  }

  // 删除单位
  @Mutation(() => Boolean)
  async deleteUnit(@Args('id', { type: () => Int }) id: number) {
    return this.unitService.removeUnit(id);
  }
  @Mutation(() => Unit)
  async addUserToUnit(
    @Args('unitId', { type: () => Int }) unitId: number,
    @Args('userId', { type: () => Int }) userId: number,
  ) {
    return this.unitService.addUserToUnit(unitId, userId);
  }

  @Mutation(() => Unit)
  async removeUserFromUnit(
    @Args('unitId', { type: () => Int }) unitId: number,
    @Args('userId', { type: () => Int }) userId: number,
  ) {
    return this.unitService.removeUserFromUnit(unitId, userId);
  }

  @Mutation(() => BatchImportResult)
  async importUnits(
    @Args('base64String', { type: () => String }) base64String: string,
  ): Promise<BatchImportResult> {
    try {
      return await this.unitService.batchImportUnitsFromBase64(base64String);
    } catch (error) {
      console.error('导入失败:', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : '导入过程中发生未知错误',
      );
    }
  }

  @Mutation(() => String)
  async exportUnits(
    @Args('searchTerm', { type: () => String, nullable: true })
    searchTerm?: string,
  ) {
    // 1. 调用服务层生成Excel Buffer
    const excelBuffer = await this.unitService.exportUnits(searchTerm);

    // 2. 保存到临时目录
    const tempDir = join(__dirname, '../../uploads/temp');
    await fs.promises.mkdir(tempDir, { recursive: true });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    const fileName = `units_${uuidv4()}.xlsx`;
    const filePath = join(tempDir, fileName);
    await fs.promises.writeFile(filePath, excelBuffer);

    // 3. 返回完整的可下载URL
    const backendBaseUrl = 'http://localhost:3000';
    return `${backendBaseUrl}/uploads/temp/${fileName}`;
  }
}
