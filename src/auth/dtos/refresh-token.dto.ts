import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class RefreshTokenDto extends createZodDto(
  z.object({ refreshToken: z.string().min(1) }),
) {}
