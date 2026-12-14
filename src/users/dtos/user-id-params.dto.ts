import { createZodDto } from 'nestjs-zod';
import { userSchema } from '../user.js';

export class UserIdParamsDto extends createZodDto(
  userSchema.pick({ id: true }),
) {}
