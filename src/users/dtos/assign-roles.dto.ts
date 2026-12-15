import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { roleSchema } from '../user.js';

export class AssignRolesDto extends createZodDto(
  z.object({ roles: z.array(roleSchema).min(1) }),
) {}
