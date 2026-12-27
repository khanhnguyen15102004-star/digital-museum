import {
  useState
} from 'react';

import {
  askMuseum
} from '../api/chat';

import type {
  ChatSource
} from '../api/types';

import type {
  ChatMessage
} from './MessageList';

export function useChat(
  artifactId: string
) {
  const [input, setInput] = useState('');

  const [mode, setMode] =
    useState('artifact_only');

  const [messages, setMessages] =
    useState<ChatMessage[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  async function ask(question: string) {
    const q = question.trim();

    if (!q || loading) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        role: 'user',
        text: q
      }
    ]);

    setLoading(true);
    setError('');

    try {
      const result = await askMuseum(
        q,
        artifactId,
        mode
      );

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: result.answer,
          sources: result.sources as ChatSource[]
        }
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không kết nối được RAG'
      );
    } finally {
      setLoading(false);
    }
  }

  return {
    input,
    setInput,

    mode,
    setMode,

    messages,

    loading,
    error,

    ask
  };
}