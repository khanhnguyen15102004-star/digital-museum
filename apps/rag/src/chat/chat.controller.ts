import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ChatDto } from './chat.dto';
import { ChatService } from './chat.service';
import { RateLimitGuard } from './rate-limit.guard';
@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}
  @Post()
  @UseGuards(RateLimitGuard)
  ask(@Body() dto: ChatDto) { return this.chat.ask(dto); }
}