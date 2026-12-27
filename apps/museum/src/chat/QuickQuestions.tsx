const questions = [
  'Hiện vật này có niên đại nào?',
  'Hiện vật có ý nghĩa lịch sử gì?',
  'Nguồn tư liệu của hiện vật ở đâu?',
  'Hiện vật liên quan sự kiện nào?'
];

export function QuickQuestions({
  onPick
}: {
  onPick: (question: string) => void;
}) {
  return (
    <div className="my-3 flex flex-wrap gap-2">
      {questions.map((question) => (
        <button
          key={question}
          onClick={() => onPick(question)}
          className="rounded-full border border-white/15 px-3 py-2 text-xs text-stone-300 hover:bg-white/10"
        >
          {question}
        </button>
      ))}
    </div>
  );
}