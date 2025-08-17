import { IsString, IsNotEmpty, IsInt } from 'class-validator';

export class CreateUserFileDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  base64Content: string;

  @IsInt()
  @IsNotEmpty()
  userId: number;
}
