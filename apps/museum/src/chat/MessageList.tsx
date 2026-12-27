import type {
  ChatSource
} from '../api/types';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  sources?: ChatSource[];
}

export function MessageList({
  messages
}: {
  messages: ChatMessage[];
}) {
  return (
    <div className="max-h-64 space-y-3 overflow-y-auto">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`rounded-xl p-3 text-sm leading-6 ${
            message.role === 'user'
              ? 'bg-white/10'
              : 'bg-amber-100/10'
          }`}
        >
          {message.text}

          {message.sources?.map(
            (source, sourceIndex) => (
              <div
                key={sourceIndex}
                className="gold mt-2 text-xs"
              >
                Nguồn: {source.title || source.artifactId}
              </div>
            )
          )}
        </div>
      ))}
    </div>
  );
}