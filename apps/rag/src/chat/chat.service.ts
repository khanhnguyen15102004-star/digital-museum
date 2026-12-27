import { Injectable } from '@nestjs/common';
import { ChatDto } from './chat.dto';
import { RetrievalService } from './retrieval.service';
import { LlmService } from '../gemini/llm.service';
import { HistoryStore } from './history.store';

@Injectable()
export class ChatService {
  constructor(private readonly retrieval: RetrievalService, private readonly llm: LlmService, private readonly history: HistoryStore) {}
  async ask(dto: ChatDto) {
    const chatId = dto.chatId || 'anonymous';
    const onlyThis = dto.mode === 'related_history' ? undefined : dto.artifactId;
    const evidence = await this.retrieval.retrieve(dto.question, onlyThis);
    if (!evidence.length && this.llm.strict) return { answer: 'Chưa đủ tư liệu công khai trong bảo tàng để trả lời câu hỏi này.', sources: [], chatId };
    const { text: answer, web } = await this.llm.answer(dto.question, evidence);
    await this.history.append(chatId, { role: 'user', text: dto.question });
    await this.history.append(chatId, { role: 'assistant', text: answer });
    const museum = [...new Map(evidence.map(e => [e.artifactId, { artifactId: e.artifactId, title: e.title }])).values()];
    return { answer, sources: [...museum, ...web.map(title => ({ title: `Web: ${title}` }))], chatId };
  }
}