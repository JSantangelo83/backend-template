import { createZodDto } from 'nestjs-zod';
import { createUserSchema } from '../user.js';

export class CreateUserDto extends createZodDto(createUserSchema) {}
