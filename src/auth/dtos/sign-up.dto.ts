import { createZodDto } from 'nestjs-zod';
import { createUserSchema } from '../../users/user.js';

export class SignUpDto extends createZodDto(createUserSchema) {}
