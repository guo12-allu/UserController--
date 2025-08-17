// src/user-file/graphql/user-file.input.ts
import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class CreateUserFileInput {
  @Field()
  name: string;

  @Field()
  type: string;

  @Field()
  base64Content: string;

  @Field(() => Int)
  userId: number;
}
