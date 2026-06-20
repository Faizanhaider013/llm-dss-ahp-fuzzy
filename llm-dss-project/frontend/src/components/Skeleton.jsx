export function SkeletonTable({ rows = 6, cols = 5 }) {
  return (
    <div className="card">
      <div className="skeleton h-6 w-48 mb-5" />
      <div className="space-y-3">
        <div className="skeleton h-8 w-full" />
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="skeleton h-5 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card">
          <div className="skeleton h-4 w-20 mb-3" />
          <div className="skeleton h-8 w-16" />
        </div>
      ))}
    </div>
  )
}
