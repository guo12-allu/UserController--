/*
  Warnings:

  - You are about to drop the column `userId` on the `Experience` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `Skill` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `user_id` to the `Experience` table without a default value. This is not possible if the table is not empty.

*/
-- 1. 首先移除旧外键约束
ALTER TABLE "Experience" DROP CONSTRAINT "Experience_userId_fkey";

-- 2. 删除旧列
ALTER TABLE "Experience" DROP COLUMN "userId";

-- 3. 添加新列（暂时可为空）
ALTER TABLE "Experience" ADD COLUMN "user_id" INTEGER;

-- 4. 为现有数据设置默认用户ID
-- 替换 1 为实际存在的有效用户ID
UPDATE "Experience" SET "user_id" = 1; 

-- 5. 设置列非空
ALTER TABLE "Experience" ALTER COLUMN "user_id" SET NOT NULL;

-- 6. 创建技能唯一索引
CREATE UNIQUE INDEX "Skill_name_key" ON "Skill"("name");

-- 7. 添加新外键约束
ALTER TABLE "Experience" ADD CONSTRAINT "Experience_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;