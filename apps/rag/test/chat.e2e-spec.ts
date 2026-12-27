import { Test } from '@nestjs/testing';
import { ChatController } from '../src/chat/chat.controller';
import { ChatService } from '../src/chat/chat.service';
import { RateLimitGuard } from '../src/chat/rate-limit.guard';
describe('ChatController', () => {
  it('passes validated chat request to chat service', async () => {
    const chat = { ask: jest.fn().mockResolvedValue({ answer: 'ok', sources: [], chatId: 'c1' }) };
    const module = await Test.createTestingModule({ controllers: [ChatController], providers: [{ provide: ChatService, useValue: chat }] })
      .overrideGuard(RateLimitGuard).useValue({ canActivate: () => true }).compile();
    const controller = module.get(ChatController);
    await expect(controller.ask({ question: 'test' } as any)).resolves.toEqual({ answer: 'ok', sources: [], chatId: 'c1' });
    expect(chat.ask).toHaveBeenCalled();
  });
});