import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OPEN_PROMPT, STRICT_PROMPT } from '../chat/prompt';
import { gemini } from './gemini.api';

type Reply = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    groundingMetadata?: { groundingChunks?: Array<{ web?: { title?: string } }> };
  }>;
};

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  constructor(private readonly config: ConfigService) {}

  get strict() {
    return this.config.get<string>('STRICT_MODE') === 'true';
  }

  async answer(question: string, evidence: Array<{ title: string; text: string }>) {
    const documents = evidence.length ? evidence.map((e, i) => `[${i + 1}] ${e.title}\n${e.text}`) : ['(không có tư liệu liên quan)'];
    const prompt = ['TƯ LIỆU:', ...documents, `CÂU HỎI: ${question}`].join('\n\n');
    const body = {
      systemInstruction: { parts: [{ text: this.strict ? STRICT_PROMPT : OPEN_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    };
    const key = this.config.get<string>('GEMINI_API_KEY')!;
    const models = [
      this.config.get<string>('GEMINI_CHAT_MODEL', 'gemini-3.8-flash'),
      this.config.get<string>('GEMINI_FALLBACK_MODEL', 'gemini-3.5-flash-lite'),
    ];
    // Thử kèm tìm kiếm Google trước; hết lượt hoặc không được hỗ trợ thì trả lời không tìm kiếm.
    const requests = this.strict ? [body] : [{ ...body, tools: [{ google_search: {} }] }, body];

    let result: Reply | undefined;
    let failure: unknown;
    attempts: for (const model of models) {
      for (const request of requests) {
        try { result = await gemini<Reply>(key, model, 'generateContent', request); break attempts; }
        catch (error) { failure = error; this.logger.warn(error instanceof Error ? error.message : String(error)); }
      }
    }
    if (!result) throw failure;

    const candidate = result.candidates?.[0];
    const text = (candidate?.content?.parts ?? []).filter((part) => !part.thought).map((part) => part.text ?? '').join('').trim();
    if (!text) throw new Error('Gemini returned an empty answer');
    const web = [...new Set((candidate?.groundingMetadata?.groundingChunks ?? []).map((c) => c.web?.title).filter((t): t is string => !!t))].slice(0, 3);
    return { text, web };
  }
}
