import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ImportFailure {
  @Field(() => Object)
  data: any;

  @Field()
  error: string;
}

@ObjectType()
export class BatchImportResult {
  @Field()
  successCount: number;

  @Field(() => [ImportFailure])
  failed: ImportFailure[];

  @Field()
  total: number;
}
