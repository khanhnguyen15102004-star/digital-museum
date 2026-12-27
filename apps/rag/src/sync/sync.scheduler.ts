import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SyncService } from './sync.service';

@Injectable()
export class SyncScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(SyncScheduler.name);
  constructor(private readonly sync: SyncService) {}

  onApplicationBootstrap() {
    void this.runSync();
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async runSync() {
    try { await this.sync.syncOnce(); }
    catch (error) { this.logger.error(`Scheduled sync failed: ${error instanceof Error ? error.message : String(error)}`); }
  }
}
