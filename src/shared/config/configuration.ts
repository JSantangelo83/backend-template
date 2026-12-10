import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['dev', 'test', 'production']).default('dev'),
  PORT: z.coerce.number().int().positive().default(3000),
  DB_NAME: z.string().min(1),
});

function validateEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const configuration = () => {
  const env = validateEnv();

  return {
    server: {
      port: env.PORT,
    },
    db: {
      name: env.DB_NAME,
    },
  };
};

export type AppConfig = ReturnType<typeof configuration>;