import Link from 'next/link';
import { formatDeadline, isDeadlinePassed } from '@/lib/utils';

interface ParticipatedPollItemProps {
  id: string;
  question: string;
  deadline: string;
  status: string;
  userVote: {
    option_text: string;
    voted_at: string;
  } | null;
}

export default function ParticipatedPollItem({ id, question, deadline, status, userVote }: ParticipatedPollItemProps) {
  const closed = status === 'closed' || isDeadlinePassed(deadline);

  return (
    <div className="card flex items-center justify-between p-4">
      <div className="min-w-0 flex-1">
        <div className="font-medium truncate">{question}</div>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
            closed ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {closed ? 'Closed' : 'Active'}
          </span>
          {userVote && <span>Your vote: {userVote.option_text}</span>}
          <span>Deadline: {formatDeadline(deadline)}</span>
        </div>
      </div>
      <div className="ml-4 shrink-0">
        {closed ? (
          <Link href={`/polls/${id}/vote`} className="btn btn-secondary text-xs">
            View Results
          </Link>
        ) : (
          <span className="text-xs text-gray-400">Waiting for results</span>
        )}
      </div>
    </div>
  );
}
