import {
  useChat
} from './useChat';

import {
  MessageList
} from './MessageList';

import {
  QuickQuestions
} from './QuickQuestions';

import {
  ModeToggle
} from './ModeToggle';

export function ChatBox({
  artifactId
}: {
  artifactId: string;
}) {
  const chat = useChat(artifactId);

  return (
    <div className="mt-6 border-t border-white/10 pt-5">
      <h3 className="gold mb-3 text-lg">
        Trợ lý tư liệu lịch sử
      </h3>

      <ModeToggle
        mode={chat.mode}
        setMode={chat.setMode}
      />

      <MessageList
        messages={chat.messages}
      />

      <QuickQuestions
        onPick={chat.ask}
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();

          chat.ask(chat.input);

          chat.setInput('');
        }}
        className="mt-3 flex gap-2"
      >
        <input
          value={chat.input}
          onChange={(event) =>
            chat.setInput(event.target.value)
          }
          placeholder="Hỏi về hiện vật..."
          className="min-w-0 flex-1 rounded-lg bg-white/10 p-3 text-sm outline-none focus:ring-1 focus:ring-amber-300"
        />

        <button
          disabled={chat.loading}
          className="rounded-lg bg-amber-200 px-4 text-sm font-medium text-black disabled:opacity-50"
        >
          {chat.loading ? '...' : 'Gửi'}
        </button>
      </form>

      {chat.error && (
        <p className="mt-3 text-xs text-red-300">
          {chat.error}
        </p>
      )}
    </div>
  );
}