import type {
  Artifact
} from '../api/types';

export function FallbackList({
  items,
  onSelect
}: {
  items: Artifact[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-3">
      {items.map((artifact) => (
        <button
          key={artifact.artifactId}
          onClick={() => onSelect(artifact.artifactId)}
          className="panel rounded-xl p-4 text-left"
        >
          <div className="gold font-medium">
            {artifact.title}
          </div>

          <p className="mt-2 line-clamp-3 text-sm text-stone-400">
            {artifact.description}
          </p>
        </button>
      ))}
    </div>
  );
}