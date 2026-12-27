import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from 'node:crypto';

const KEY_LENGTH = 32;
const COST = { N: 2 ** 15, r: 8, p: 3 };

function derive(
  password: string,
  salt: Buffer,
  { N, r, p }: ScryptOptions & typeof COST,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      KEY_LENGTH,
      { N, r, p, maxmem: 256 * N * r },
      (error, key) => (error ? reject(error) : resolve(key)),
    );
  });
}

/** Parametrlar xesh bilan saqlanadi, keyin kuchaytirilsa eski parollar ishlayveradi. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  const { N, r, p } = COST;
  return ['scrypt', N, r, p, salt.toString('hex'), key.toString('hex')].join(
    '$',
  );
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [, N, r, p, salt, hash] = stored.split('$');
  const key = await derive(password, Buffer.from(salt, 'hex'), {
    N: Number(N),
    r: Number(r),
    p: Number(p),
  });
  return timingSafeEqual(key, Buffer.from(hash, 'hex'));
}
