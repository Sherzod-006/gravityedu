export interface Env {
  PORT: number;
  DATABASE_URL: string;
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const port = Number(raw.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('PORT 0–65535 oralig‘idagi butun son bo‘lishi kerak.');
  }
  const url = raw.DATABASE_URL;
  if (typeof url !== 'string' || !/^postgres(ql)?:\/\//.test(url)) {
    throw new Error(
      'DATABASE_URL topilmadi yoki noto‘g‘ri. .env.example dan .env yarating.',
    );
  }
  return { PORT: port, DATABASE_URL: url };
}
