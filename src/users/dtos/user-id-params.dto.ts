import { createZodDto } from '../../shared/zod/create-zod-dto.js';
import { userSchema } from '../user.js';

export class UserIdParamsDto extends createZodDto(userSchema.pick({ id: true })) {}