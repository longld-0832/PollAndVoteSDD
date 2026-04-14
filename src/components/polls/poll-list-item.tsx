import Link from 'next/link';
import { formatDeadline, isDeadlinePassed } from '@/lib/utils';

interface PollListItemProps {
  id: string;
  question: string;
  deadline: string;
  status: string;
  voteCount: number;
  optionCount: number;
  shareCode: string;
}

export default function PollListItem({ id, question, deadline, status, voteCount, optionCount, shareCode }: PollListItemProps) {
  const closed = status === 'closed' || isDeadlinePassed(deadline);

  return (
    <div className="card flex items-center justify-between p-4">
      <div className="min-w-0 flex-1">
        <Link href={`/polls/${id}/vote`} className="font-medium hover:text-blue-600 truncate block">
          {question}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
            closed ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {closed ? 'Closed' : 'Active'}
          </span>
          <span>{optionCount} options</span>
          <span>{voteCount} votes</span>
          <span>Deadline: {formatDeadline(deadline)}</span>
        </div>
      </div>
      <div className="ml-4 flex shrink-0 gap-2">
        <Link href={`/polls/${id}/vote`} className="btn btn-secondary text-xs">
          View
        </Link>
      </div>
    </div>
  );
}
