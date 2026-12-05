import { createApp } from './app.js';
import { RedisCache } from './cache/redis.cache.js';
import { McsrvstatClient } from './clients/mcsrvstat.client.js';
import { env } from './config/env.js';

const app = createApp({
  client: new McsrvstatClient(env.MCSRVSTAT_BASE_URL),
  cache: new RedisCache(env.REDIS_URL),
  ttlSegundos: env.CACHE_TTL_SEGUNDOS,
});

app.listen(env.PORT, () => {
  console.log(`[api] rodando em http://localhost:${env.PORT}`);
});
