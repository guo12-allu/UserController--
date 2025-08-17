// src/user-file/user-file.resolver.ts
import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UserFileService } from './user-files.service';
import { CreateUserFileDto } from './dto/create-user-file.dto';
import { UserFile } from './dto/userfile.entity';
import { UserFileResponseDto } from './dto/user-file-responsse.dto';

@Resolver(() => UserFile)
export class UserFileResolver {
  constructor(private readonly userFileService: UserFileService) {}

  @Mutation(() => UserFile)
  async uploadUserFile(
    @Args('input') createUserFileDto: CreateUserFileDto,
  ): Promise<UserFileResponseDto> {
    console.log(createUserFileDto);
    return this.userFileService.uploadFile(createUserFileDto);
  }

  @Query(() => [UserFile])
  async getUserFiles(
    @Args('userId') userId: number,
  ): Promise<UserFileResponseDto[]> {
    return this.userFileService.getUserFiles(userId);
  }

  @Mutation(() => Boolean)
  async deleteUserFile(
    @Args('fileId') fileId: string,
    @Args('userId') userId: number,
  ) {
    return this.userFileService.deleteFile(fileId, userId);
  }
}
