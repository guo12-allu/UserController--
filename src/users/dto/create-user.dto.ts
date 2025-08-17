import { InputType, Field } from '@nestjs/graphql';
import {
  IsBoolean,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  Length,
  IsOptional,
  IsArray,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class CreateUserDto {
  @Field()
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  username: string;

  @Field()
  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @Length(6, 12)
  password: string;

  @Field() // uuid 在 Prisma 中是 @unique，设为必填
  @IsString()
  @IsNotEmpty({ message: 'uuid 不能为空' })
  uuid: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  address?: string;

  @Field()
  @IsString()
  @IsNotEmpty({ message: '手机号不能为空' })
  @IsPhoneNumber('CN')
  phone: string;

  @Field()
  @IsString()
  @IsNotEmpty({ message: '性别不能为空' })
  gender: string;

  @Field()
  @IsString()
  @IsNotEmpty({ message: '年龄不能为空' })
  age: string;

  @Field(() => Boolean, { nullable: true, defaultValue: true })
  @IsBoolean()
  @IsOptional()
  isEnable?: boolean = true;

  @Field({ nullable: true })
  @IsInt({ message: 'unitId 必须是整数' })
  @IsOptional()
  unitId?: number;

  @Field(() => [Number], { nullable: true })
  @IsArray({ message: 'skillIds 必须是数组' })
  @Type(() => Number)
  @IsInt({ each: true, message: 'skillIds 每个元素必须是整数' })
  @IsOptional()
  skillIds?: number[];
}
