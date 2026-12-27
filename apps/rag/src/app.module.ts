import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { validateEnv } from './config/env';
import { CmsClient } from './cms/cms.client';
import { EmbeddingService } from './gemini/embedding.service';
import { LlmService } from './gemini/llm.service';
import { QdrantService } from './qdrant/qdrant.service';
import { SyncService } from './sync/sync.service';
import { SyncScheduler } from './sync/sync.scheduler';
import { ChatController } from './chat/chat.controller';
import { ChatService } from './chat/chat.service';
import { RetrievalService } from './chat/retrieval.service';
import { PublicationGuard } from './chat/publication-guard';
import { HistoryStore } from './chat/history.store';
import { RateLimitGuard } from './chat/rate-limit.guard';
import { HealthController } from './health/health.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }), ScheduleModule.forRoot()],
  controllers: [ChatController, HealthController],
  providers: [CmsClient, EmbeddingService, LlmService, QdrantService, SyncService, SyncScheduler,
    ChatService, RetrievalService, PublicationGuard, HistoryStore, RateLimitGuard],
})
export class AppModule {}