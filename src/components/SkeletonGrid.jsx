export default function SkeletonGrid({ count = 8 }) {
  // Hardcoded visual math seeds to mimic natural varied photography
  const aspects = [1.3, 0.8, 1.5, 1.0, 1.8, 0.9, 1.4, 1.1];
  
  return (
    <div className="flex flex-wrap gap-3 w-full after:content-[''] after:grow-[999999999] after:min-w-[50%]">
      {Array.from({ length: count }).map((_, i) => {
        const aspect = aspects[i % aspects.length];
        return (
          <div
            key={i}
            className="group relative flex-grow h-[200px] sm:h-[240px] md:h-[280px] rounded-2xl overflow-hidden bg-[var(--surface-3)] animate-pulse"
            style={{ flexGrow: aspect, flexBasis: `${aspect * 240}px` }}
          />
        );
      })}
    </div>
  );
}

