import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify<string, Buffer, number, ScryptOptions, Buffer>(
  scrypt,
);

const KEY_LENGTH = 64;
const OPTIONS: ScryptOptions = {
  N: 2 ** 17,
  r: 8,
  p: 1,
  maxmem: 256 * 1024 * 1024,
};

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH, OPTIONS);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [saltHex, keyHex] = stored.split(':');
  const key = await scryptAsync(
    password,
    Buffer.from(saltHex, 'hex'),
    KEY_LENGTH,
    OPTIONS,
  );
  return timingSafeEqual(key, Buffer.from(keyHex, 'hex'));
}
