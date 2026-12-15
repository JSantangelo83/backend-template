import type { ExecutionContext } from '@nestjs/common';

export const param = (name: string) => (context: ExecutionContext) =>
  [context.switchToHttp().getRequest().params[name] as string] as const;
