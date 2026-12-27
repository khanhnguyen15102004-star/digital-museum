import { api } from './client';

import type {
  ChatResponse
} from './types';

export async function askMuseum(
  question: string,
  artifactId?: string,
  mode = 'artifact_only'
): Promise<ChatResponse> {
  return api<ChatResponse>(
    '/api/rag/chat',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        question,
        artifactId,
        mode
      })
    }
  );
}