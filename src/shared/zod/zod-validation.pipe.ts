import { ArgumentMetadata, BadRequestException, Injectable, InternalServerErrorException, PipeTransform } from '@nestjs/common';
import { z } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  transform(value: unknown, { metatype, type }: ArgumentMetadata) {
    if (type === 'custom') return value;   // custom param decorators (e.g. @CurrentUser) are skipped

    const schema = (metatype as { schema?: z.ZodType } | undefined)?.schema;
    if (!schema) {
      throw new InternalServerErrorException(`Missing Zod DTO for @${type}() of type ${metatype?.name ?? 'unknown'}`);
    }

    const result = schema.safeParse(value);
    if (!result.success) throw new BadRequestException(z.treeifyError(result.error));
    return result.data;
  }
}