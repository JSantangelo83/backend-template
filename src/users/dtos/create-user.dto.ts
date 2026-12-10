import { z } from 'zod';
import { createZodDto } from '../../shared/zod/create-zod-dto.js';
import type { CreateUserInput } from '../user.js';

export const createUserSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.email(),
  password: z.string().min(8).max(72),
}) satisfies z.ZodType<CreateUserInput>;

export class CreateUserDto extends createZodDto(createUserSchema) {}