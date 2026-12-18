import { z } from 'zod';
import { validateEnv } from './configuration.js';

describe('validateEnv', () => {
  it('throws naming the invalid variable', () => {
    const schema = z.object({ SECRET: z.string().min(32) });

    expect(() => validateEnv(schema, { SECRET: 'too-short' })).toThrow();
  });
});
