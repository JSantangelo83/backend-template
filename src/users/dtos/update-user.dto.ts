import { createZodDto } from 'nestjs-zod';
import { updateUserSchema } from '../user.js';

export class UpdateUserDto extends createZodDto(updateUserSchema) {}
