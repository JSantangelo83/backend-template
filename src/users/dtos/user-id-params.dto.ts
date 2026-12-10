import { z } from 'zod';
import { createZodDto } from '../../shared/zod/create-zod-dto.js';

export class UserIdParamsDto extends createZodDto(z.object({ id: z.uuid() })) {}