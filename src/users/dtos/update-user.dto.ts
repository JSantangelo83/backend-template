import { createZodDto } from '../../shared/zod/create-zod-dto.js';
import { updateUserSchema } from '../user.js';

export class UpdateUserDto extends createZodDto(updateUserSchema) {}