import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['dev', 'test', 'production']).default('dev'),
  PORT: z.coerce.number().int().positive().default(3000),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string().min(1),
  API_PREFIX: z.string().min(1).default('api'),
  SWAGGER_ENABLED: z.stringbool().default(false),
  SWAGGER_PATH: z.string().min(1).default('docs'),
  ADMIN_NAME: z.string().min(1).default('admin'),
  ADMIN_PASSWORD: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  APP_NAME: z.string().min(1).default('backend-template'),
});

export function validateEnv<T extends z.ZodType>(
  schema: T,
  env: NodeJS.ProcessEnv = process.env,
): z.output<T> {
  const result = schema.safeParse(env);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

export const configuration = () => {
  const env = validateEnv(envSchema);

  return {
    app: {
      name: env.APP_NAME,
    },
    server: {
      port: env.PORT,
      apiPrefix: env.API_PREFIX,
    },
    admin: {
      name: env.ADMIN_NAME,
      password: env.ADMIN_PASSWORD,
    },
    auth: {
      jwtSecret: env.JWT_SECRET,
    },
    swagger: {
      enabled: env.SWAGGER_ENABLED,
      path: env.SWAGGER_PATH,
    },
    db: {
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      name: env.DB_NAME,
    },
  };
};

export type AppConfig = ReturnType<typeof configuration>;
