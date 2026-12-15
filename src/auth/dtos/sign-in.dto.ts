import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class SignInDto extends createZodDto(
  z.object({ email: z.email(), password: z.string().min(1) }),
) {}
