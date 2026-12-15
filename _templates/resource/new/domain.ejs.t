---
to: src/<%= kebabPlural %>/<%= kebab %>.ts
---
import { z } from 'zod';

export const <%= camel %>Schema = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(255),
});

export const create<%= Pascal %>Schema = <%= camel %>Schema.pick({ name: true });

export const update<%= Pascal %>Schema = <%= camel %>Schema.pick({ name: true }).partial();

export type <%= Pascal %> = z.infer<typeof <%= camel %>Schema>;
export type Create<%= Pascal %>Input = z.infer<typeof create<%= Pascal %>Schema>;
export type Update<%= Pascal %>Input = z.infer<typeof update<%= Pascal %>Schema>;
