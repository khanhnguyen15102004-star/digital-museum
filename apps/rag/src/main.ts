import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Vite chuyển tiếp nguyên đường dẫn /api/rag/... nên prefix phải khớp.
  app.setGlobalPrefix('api/rag');
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = Number(process.env.PORT || 8090);
  await app.listen(port, '0.0.0.0');
  console.log(`RAG service listening on ${port}`);
}
bootstrap();