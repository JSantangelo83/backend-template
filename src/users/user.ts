import z from 'zod';

export const roleSchema = z.enum(['admin', 'user']);

export const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(255),
  email: z.email(),
  roles: z.array(roleSchema),
});

export const createUserSchema = userSchema
  .pick({ name: true, email: true })
  .extend({ password: z.string().min(8).max(72) });

export const updateUserSchema = userSchema
  .pick({ name: true, email: true })
  .partial();

export const DEFAULT_ROLES: Role[] = ['user'];

export type User = z.infer<typeof userSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type Role = z.infer<typeof roleSchema>;
