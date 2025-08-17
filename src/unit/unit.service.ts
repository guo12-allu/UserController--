import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'index';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { Unit } from './entities/unit.entity';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ImportFailure } from './dto/import-result.dto';
import { BatchImportResult } from './dto/import-result.dto';
import * as XLSX from 'xlsx';
// import { Readable } from 'stream';
import { BadRequestException } from '@nestjs/common';
interface ExcelRow {
  单位编码?: string;
  单位名称?: string;
  用户ID列表?: string;
  创建时间?: string;
}
interface ImportResult {
  success: boolean;
  index: number;
  error?: string;
  data?: {
    rowNumber: number;
    unitCode?: string;
    unitName?: string;
    userIdsStr: string;
  };
}

@Injectable()
export class UnitService {
  constructor(private readonly prisma: PrismaService) {}

  // 创建单位
  async createUnit(createUnitDto: CreateUnitDto): Promise<Unit> {
    const { userIds = [], ...unitData } = createUnitDto;

    // 1. 验证所有用户存在
    if (userIds.length > 0) {
      const existingUsers = await this.prisma.user.findMany({
        where: { id: { in: userIds } },
      });

      if (existingUsers.length !== userIds.length) {
        const missingIds = userIds.filter(
          (id) => !existingUsers.some((u) => u.id === id),
        );
        throw new HttpException(
          `以下用户不存在: ${missingIds.join(', ')}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      //用户是否已属于其他单位
      const usersWithUnits = await this.prisma.user.findMany({
        where: { id: { in: userIds } },
        include: { unit: true }, // 获取用户关联的单位
      });

      const alreadyInUnitIds = usersWithUnits
        .filter((user) => user.unit !== null) // 只要关联了单位（非null），就视为已关联
        .map((user) => user.id);

      if (alreadyInUnitIds.length > 0) {
        throw new HttpException(
          `以下用户已属于其他单位，无法关联新单位: ${alreadyInUnitIds.join(', ')}`,
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // 创建单位并关联用户
    return this.prisma.unit.create({
      data: {
        ...unitData,
        users: {
          connect: userIds.map((id) => ({ id })),
        },
      },
      include: { users: true },
    });
  }

  // 查询所有单位
  async findAllUnit(): Promise<Unit[]> {
    return this.prisma.unit.findMany({
      include: { users: true },
    });
  }

  // 根据ID查询单位
  async findOneUnit(id: number): Promise<Unit> {
    const numericId = Number(id);
    if (isNaN(numericId)) {
      throw new HttpException('无效的单位ID', HttpStatus.BAD_REQUEST);
    }

    const unit = await this.prisma.unit.findUnique({
      where: { id: numericId },
      include: { users: true },
    });

    if (!unit) {
      throw new NotFoundException(`单位ID ${numericId} 不存在`);
    }

    return unit;
  }

  // 更新单位
  async updateUnit(id: number, updateUnitDto: UpdateUnitDto): Promise<Unit> {
    const numericId = Number(id);
    if (isNaN(numericId)) {
      throw new HttpException('无效的单位ID', HttpStatus.BAD_REQUEST);
    }

    // 检查单位是否存在
    await this.findOneUnit(numericId);

    const { userIds, ...updateData } = updateUnitDto;

    // 1. 验证所有用户存在
    if (userIds && userIds.length > 0) {
      const existingUsers = await this.prisma.user.findMany({
        where: { id: { in: userIds } },
      });

      if (existingUsers.length !== userIds.length) {
        const missingIds = userIds.filter(
          (id) => !existingUsers.some((u) => u.id === id),
        );
        throw new HttpException(
          `以下用户不存在: ${missingIds.join(', ')}`,
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // 获取当前单位关联的用户
    const existingUnit = await this.prisma.unit.findUnique({
      where: { id: numericId },
      include: { users: true },
    });
    if (!existingUnit) {
      throw new NotFoundException(`单位ID ${numericId} 不存在`);
    }
    const currentUserIds = existingUnit.users.map((user) => user.id);

    // 计算需要断开/连接的用户
    const usersToDisconnect = currentUserIds
      .filter((id) => userIds && !userIds.includes(id))
      .map((id) => ({ id }));
    const usersToConnect = userIds
      ? userIds
          .filter((id) => !currentUserIds.includes(id)) // 仅关注"新添加的用户"
          .map((id) => ({ id }))
      : [];

    // 2. 校验：新添加的用户是否已属于其他单位（非当前单位）
    if (usersToConnect.length > 0) {
      const newUserIds = usersToConnect.map((item) => item.id);
      const usersWithUnits = await this.prisma.user.findMany({
        where: { id: { in: newUserIds } },
        include: { unit: true }, // 获取用户关联的单位（单个对象）
      });

      // 筛选：已关联单位，且单位不是当前单位
      const alreadyInOtherUnitIds = usersWithUnits
        .filter(
          (user) =>
            user.unit !== null && // 已关联单位
            user.unit.id !== numericId, // 单位不是当前单位
        )
        .map((user) => user.id);

      if (alreadyInOtherUnitIds.length > 0) {
        throw new HttpException(
          `以下用户已属于其他单位，无法关联当前单位: ${alreadyInOtherUnitIds.join(', ')}`,
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // 更新单位信息和用户关联
    return this.prisma.unit.update({
      where: { id: numericId },
      data: {
        ...updateData,
        users: {
          disconnect: usersToDisconnect,
          connect: usersToConnect,
        },
      },
      include: { users: true },
    });
  }

  // 删除单位
  async removeUnit(id: number): Promise<boolean> {
    await this.findOneUnit(id);

    try {
      await this.prisma.unit.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  // 给用户添加单位（补充校验）
  async addUserToUnit(unitId: number, userId: number): Promise<Unit> {
    const numericUnitId = Number(unitId);
    const numericUserId = Number(userId);

    if (isNaN(numericUnitId) || isNaN(numericUserId)) {
      throw new HttpException('无效的单位ID或用户ID', HttpStatus.BAD_REQUEST);
    }

    // 检查单位和用户是否存在
    await this.findOneUnit(numericUnitId);
    const user = await this.prisma.user.findUnique({
      where: { id: numericUserId },
      include: { unit: true }, // 获取用户关联的单位（单个对象）
    });
    if (!user) {
      throw new NotFoundException(`用户ID ${numericUserId} 不存在`);
    }

    // 校验：用户是否已属于其他单位（非当前单位）
    if (user.unit !== null) {
      // 已关联单位，且单位不是当前单位
      if (user.unit.id !== numericUnitId) {
        throw new HttpException(
          `用户ID ${numericUserId} 已属于其他单位，无法添加到当前单位`,
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // 更新用户所属单位
    await this.prisma.unit.update({
      where: { id: numericUnitId },
      data: {
        users: {
          connect: { id: numericUserId },
        },
      },
      include: { users: true },
    });
    return this.findOneUnit(numericUnitId);
  }

  async removeUserFromUnit(unitId: number, userId: number): Promise<Unit> {
    const numericUnitId = Number(unitId);
    const numericUserId = Number(userId);

    if (isNaN(numericUnitId) || isNaN(numericUserId)) {
      throw new HttpException('无效的单位ID或用户ID', HttpStatus.BAD_REQUEST);
    }

    await this.findOneUnit(numericUnitId);
    const user = await this.prisma.user.findUnique({
      where: { id: numericUserId },
    });
    if (!user) {
      throw new NotFoundException(`用户ID ${numericUserId} 不存在`);
    }

    return this.prisma.unit.update({
      where: { id: numericUnitId },
      data: {
        users: {
          disconnect: { id: numericUserId },
        },
      },
      include: { users: true },
    });
  }
  /**
   * 批量导入单位（从Excel）
   * @param fileBuffer Excel文件缓冲区
   */
  async batchImportUnitsFromBase64(
    base64String: string,
  ): Promise<BatchImportResult> {
    console.log('开始处理批量导入请求');
    const failed: Array<{ data: any; error: string }> = [];
    let successCount = 0;

    try {
      // 1. 从Base64解码
      const base64Data = base64String.split(';base64,').pop() || base64String;
      const buffer = Buffer.from(base64Data, 'base64');

      if (!buffer || buffer.length === 0) {
        throw new BadRequestException('上传的文件内容为空');
      }

      // 2. 解析Excel
      let excelData: ExcelRow[];
      try {
        const workbook = XLSX.read(buffer, {
          type: 'buffer',
          cellDates: true,
          dense: true,
        });

        if (!workbook.SheetNames?.length) {
          throw new BadRequestException('Excel文件中没有工作表');
        }

        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        excelData = XLSX.utils.sheet_to_json<ExcelRow>(firstSheet, {
          defval: null,
          raw: false,
        });

        if (!excelData?.length) {
          throw new BadRequestException('Excel工作表中没有数据');
        }
      } catch (parseError: unknown) {
        const errorMessage =
          parseError instanceof Error ? parseError.message : 'Excel解析失败';
        throw new BadRequestException(errorMessage);
      }

      // 3. 准备批量操作数据
      console.log('开始解析Excel数据并提取用户ID');
      const allUserIds = new Set<number>();
      const unitCodes = new Set<string>();
      excelData.forEach((row, index) => {
        const userIdsStr = row['用户ID列表']?.toString().trim() || '';
        const extractedIds = userIdsStr
          .split(',')
          .map((id) => parseInt(id.trim(), 10))
          .filter((id) => !isNaN(id) && id > 0);
        extractedIds.forEach((id) => allUserIds.add(id));
        console.log(
          `行 ${index + 2}: 提取的用户ID - ${extractedIds.join(', ')}`,
        );
        const unitCode = row['单位编码']?.toString().trim();
        if (unitCode) unitCodes.add(unitCode);
      });
      console.log(`总共提取到 ${allUserIds.size} 个唯一用户ID`);
      console.log(`用户ID列表: ${[...allUserIds].join(', ')}`);
      // 4. 批量查询
      const [existingUsers, existingUnits] = await Promise.all([
        this.prisma.user.findMany({
          where: { id: { in: [...allUserIds] } },
          include: { unit: true },
        }),
        this.prisma.unit.findMany({
          where: { unitCode: { in: [...unitCodes] } },
        }),
      ]);
      console.log(`找到 ${existingUsers.length} 个有效用户`);
      console.log(`找到 ${existingUnits.length} 个已存在单位`);
      const existingUserIds = new Set(existingUsers.map((u) => u.id));
      const existingUnitCodes = new Set(existingUnits.map((u) => u.unitCode));
      const usersInOtherUnits = existingUsers.filter((u) => u.unit !== null);

      // 5. 事务处理
      const transactionResults = await this.prisma.$transaction(
        async (prisma) => {
          const results: ImportResult[] = [];

          for (const [index, row] of excelData.entries()) {
            const rowNumber = index + 2;
            const rowData = {
              unitCode: row['单位编码']?.toString().trim(),
              unitName: row['单位名称']?.toString().trim(),
              userIdsStr: row['用户ID列表']?.toString().trim() || '',
            };
            console.log(`\n处理第 ${rowNumber} 行数据:`);
            console.log(`单位编码: ${rowData.unitCode}`);
            console.log(`单位名称: ${rowData.unitName}`);
            console.log(`用户ID列表: ${rowData.userIdsStr}`);
            const result: ImportResult = {
              success: false,
              index,
              data: {
                rowNumber,
                unitCode: rowData.unitCode,
                unitName: rowData.unitName,
                userIdsStr: rowData.userIdsStr,
              },
            };

            try {
              // 验证必填字段
              if (!rowData.unitCode) throw new Error('单位编码不能为空');
              if (!rowData.unitName) throw new Error('单位名称不能为空');

              // 检查单位编码唯一性
              if (existingUnitCodes.has(rowData.unitCode)) {
                throw new Error(`单位编码 "${rowData.unitCode}" 已存在`);
              }

              // 处理用户ID
              const userIds = rowData.userIdsStr
                .split(',')
                .map((id) => parseInt(id.trim(), 10))
                .filter((id) => !isNaN(id) && id > 0);

              // 验证用户
              const invalidUserIds = userIds.filter(
                (id) => !existingUserIds.has(id),
              );
              if (invalidUserIds.length > 0) {
                throw new Error(`无效的用户ID: ${invalidUserIds.join(', ')}`);
              }

              // 检查用户单位冲突
              const conflictUsers = usersInOtherUnits
                .filter((u) => userIds.includes(u.id))
                .map((u) => u.username || `ID:${u.id}`);

              if (conflictUsers.length > 0) {
                throw new Error(
                  `用户已属于其他单位: ${conflictUsers.join(', ')}`,
                );
              }

              // 创建单位
              const createdUnit = await prisma.unit.create({
                data: {
                  unitCode: rowData.unitCode,
                  unitName: rowData.unitName,
                  users:
                    userIds.length > 0
                      ? {
                          connect: userIds.map((id) => ({ id: Number(id) })), // 确保是数字
                        }
                      : undefined,
                },
                include: { users: true }, // 包含关联用户
              });

              // 验证用户是否真正绑定
              if (
                userIds.length > 0 &&
                createdUnit.users.length !== userIds.length
              ) {
                const boundUserIds = createdUnit.users.map((u) => u.id);
                const unboundIds = userIds.filter(
                  (id) => !boundUserIds.includes(id),
                );
                throw new Error(`以下用户未成功绑定: ${unboundIds.join(', ')}`);
              }

              result.success = true;
            } catch (error: unknown) {
              result.error =
                error instanceof Error ? error.message : '导入失败';
            }

            results.push(result);
          }

          return results;
        },
      );

      // 6. 处理结果
      successCount = transactionResults.filter((r) => r.success).length;
      failed.push(
        ...transactionResults
          .filter((r) => !r.success && r.error && r.data)
          .map((r) => ({
            data: r.data,
            error: r.error || '未知错误',
          })),
      );

      return {
        successCount,
        failed,
        total: excelData.length,
      };
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: '导入失败',
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          details: error.message, // 包含详细错误信息
          failedRows: [], // 可选的失败行信息
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * 导出单位数据为Excel
   * @param searchTerm 可选搜索条件（用于过滤）
   * @returns Excel文件缓冲区
   */
  async exportUnits(searchTerm?: string): Promise<Buffer> {
    // 1. 查询单位数据
    let units = await this.prisma.unit.findMany({
      include: { users: true },
    });

    // 2. 应用搜索过滤（可选）
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      units = units.filter(
        (unit) =>
          unit.unitCode.toLowerCase().includes(term) ||
          unit.unitName.toLowerCase().includes(term),
      );
    }

    if (units.length === 0) {
      throw new BadRequestException('没有可导出的单位数据');
    }

    // 3. 生成 Excel Buffer
    const exportData = units.map((unit) => ({
      序号: unit.id,
      单位编码: unit.unitCode,
      单位名称: unit.unitName,
      创建时间: unit.createdAt,
      关联用户数: unit.users.length,
      关联用户ID: unit.users.map((u) => u.id).join(','),
      关联用户名称: unit.users.map((u) => u.username).join(','),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '单位数据');

    // 4. 返回 Buffer
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  }
}
