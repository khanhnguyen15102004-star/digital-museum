import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
@Injectable()
export class HistoryStore {
  private readonly redis: Redis;
  private readonly ttl: number;
  constructor(private readonly config: ConfigService) {
    this.redis = new Redis({ host: this.config.get('REDIS_HOST', 'redis'), port: Number(this.config.get('REDIS_PORT', 6379)),
      password: this.config.get('REDIS_PASSWORD') || undefined, lazyConnect: true, maxRetriesPerRequest: 1 });
    // Không có Redis thì bỏ qua lịch sử, không in lỗi liên tục.
    this.redis.on('error', () => undefined);
    this.ttl = Number(this.config.get('CHAT_HISTORY_TTL_SECONDS', 3600));
  }
  async append(chatId: string, message: { role: string; text: string }) {
    try { await this.redis.connect().catch(() => undefined); await this.redis.rpush(`rag:history:${chatId}`, JSON.stringify(message)); await this.redis.expire(`rag:history:${chatId}`, this.ttl); }
    catch { /* Redis history is optional; current answer remains available. */ }
  }
  async get(chatId: string) {
    try { await this.redis.connect().catch(() => undefined); return (await this.redis.lrange(`rag:history:${chatId}`, 0, -1)).map(v => JSON.parse(v)); }
    catch { return []; }
  }
}