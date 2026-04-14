'use client';

interface Option {
  id: string;
  text: string;
  display_order: number;
}

interface ResultsChartProps {
  options: Option[];
  voteCounts: Record<string, number>;
  totalVotes: number;
  userVote: string | null;
}

export default function ResultsChart({ options, voteCounts, totalVotes, userVote }: ResultsChartProps) {
  const sorted = [...options].sort((a, b) => a.display_order - b.display_order);

  return (
    <div className="space-y-3">
      {sorted.map((opt) => {
        const count = voteCounts[opt.id] || 0;
        const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
        const isUserVote = opt.id === userVote;

        return (
          <div key={opt.id} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className={isUserVote ? 'font-semibold' : ''}>
                {isUserVote && '✓ '}
                {opt.text}
              </span>
              <span className="text-gray-500">
                {count} vote{count !== 1 ? 's' : ''} ({pct}%)
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
      <p className="text-sm text-gray-500">{totalVotes} total vote{totalVotes !== 1 ? 's' : ''}</p>
    </div>
  );
}
