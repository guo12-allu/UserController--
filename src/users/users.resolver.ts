import {
  Args,
  Field,
  Int,
  Mutation,
  ObjectType,
  Query,
  Resolver,
} from '@nestjs/graphql';
import { User } from './model/users.model';
import { UsersService } from './users.service';
import { PrismaService } from '../../index';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { ConflictException } from '@nestjs/common';
import { ApolloError } from 'apollo-server-express';
@ObjectType()
class PagedUserResult {
  @Field(() => [User])
  users: User[];

  @Field(() => Int)
  total: number;

  @Field(() => Int)
  page: number;

  @Field(() => Int)
  pageSize: number;
}
@Resolver(() => User)
export class UsersResolver {
  constructor(
    private usersService: UsersService,
    private prismaService: PrismaService,
  ) {}
  @Query(() => PagedUserResult)
  async getAllUser(
    @Args('page', { type: () => Int, defaultValue: 1 }) page: number,
    @Args('pageSize', { type: () => Int, defaultValue: 10 }) pageSize: number,
  ): Promise<PagedUserResult> {
    const { users, total } = await this.usersService.getAllUser(page, pageSize);
    return { users, total, page, pageSize };
  }
  @Query(() => PagedUserResult)
  async getUserByName(
    @Args('username') username: string,
    @Args('page', { type: () => Int, defaultValue: 1 }) page: number,
    @Args('pageSize', { type: () => Int, defaultValue: 10 }) pageSize: number,
  ): Promise<PagedUserResult> {
    const { users, total } = await this.usersService.getUserByName(
      username,
      page,
      pageSize,
    );
    if (users.length === 0) {
      throw new ApolloError(`未找到查询的用户`);
    }
    return { users, total, page, pageSize };
  }
  @Query(() => PagedUserResult)
  async getUserByUuid(
    @Args('uuid') uuid: string,
    @Args('page', { type: () => Int, defaultValue: 1 }) page: number,
    @Args('pageSize', { type: () => Int, defaultValue: 10 }) pageSize: number,
  ): Promise<PagedUserResult> {
    const { users, total } = await this.usersService.getUserByUuid(
      uuid,
      page,
      pageSize,
    );
    if (users.length === 0) {
      throw new ApolloError(`未找到查询的用户`);
    }
    return { users, total, page, pageSize };
  }
  @Mutation(() => User)
  createUser(@Args('createUserDto') createUserDto: CreateUserDto) {
    try {
      console.log('接收到的createUserDto:', createUserDto);
      return this.usersService.createUser(createUserDto);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw new Error(`UUID冲突: ${error.message}`);
      }
      throw error;
    }
  }
  @Mutation(() => User)
  deleteUser(@Args('id', { type: () => Int }) id: number) {
    return this.usersService.deleteUser(id);
  }
  @Mutation(() => User)
  async updateUser(
    @Args('id') id: number,
    @Args('updateUserDto') updateUserDto: UpdateUserDto,
  ): Promise<User | null> {
    console.log('[updateUser] 接收到的参数:', { id, updateUserDto });
    return await this.usersService.updateUser(id, updateUserDto);
  }
}
