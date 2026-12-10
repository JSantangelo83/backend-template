import type { z } from 'zod';
import { createZodDto } from '../../shared/zod/create-zod-dto.js';
import type { UpdateUserInput } from '../user.js';
import { createUserSchema } from './create-user.dto.js';

const updateUserSchema = createUserSchema.partial() satisfies z.ZodType<UpdateUserInput>;

export class UpdateUserDto extends createZodDto(updateUserSchema) {}