import { CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
const buckets = new Map<string, { count: number; resetAt: number }>();
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const key = req.ip || 'unknown';
    const ttl = Number(this.config.get('RATE_LIMIT_TTL_SECONDS', 60)) * 1000;
    const max = Number(this.config.get('RATE_LIMIT_MAX', 15));
    const now = Date.now();
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) buckets.set(key, { count: 1, resetAt: now + ttl });
    else if (++bucket.count > max) throw new HttpException('Too many chat requests', 429);
    return true;
  }
}