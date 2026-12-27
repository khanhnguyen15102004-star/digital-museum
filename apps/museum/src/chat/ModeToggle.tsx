export function ModeToggle({
  mode,
  setMode
}: {
  mode: string;
  setMode: (value: string) => void;
}) {
  return (
    <select
      value={mode}
      onChange={(event) =>
        setMode(event.target.value)
      }
      className="mb-3 rounded-lg bg-white/10 p-2 text-sm"
    >
      <option value="artifact_only">
        Chỉ hỏi hiện vật này
      </option>

      <option value="related_history">
        Mở rộng lịch sử
      </option>
    </select>
  );
}