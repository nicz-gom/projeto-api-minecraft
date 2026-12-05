import { z } from 'zod';

// Lê as variáveis de ambiente uma única vez e falha logo na subida se algo estiver errado.
const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  MCSRVSTAT_BASE_URL: z.url().default('https://api.mcsrvstat.us/3'),
  CACHE_TTL_SEGUNDOS: z.coerce.number().int().positive().default(300),
});

export const env = envSchema.parse(process.env);
