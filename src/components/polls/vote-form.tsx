'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Option {
  id: string;
  text: string;
  display_order: number;
  vote_count?: number;
}

interface VoteFormProps {
  pollId: string;
  question: string;
  options: Option[];
  userVote: string | null;
  showResults: boolean;
  totalVotes?: number;
}

export default function VoteForm({ pollId, question, options, userVote, showResults, totalVotes }: VoteFormProps) {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const hasVoted = !!userVote;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOption) {
      setError('Please select an option');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ option_id: selectedOption }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error?.message ?? 'Failed to cast vote');
        return;
      }

      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">{question}</h1>

      {hasVoted ? (
        <div className="space-y-3">
          {options
            .sort((a, b) => a.display_order - b.display_order)
            .map((opt) => {
              const isSelected = opt.id === userVote;
              const pct = showResults && totalVotes ? Math.round((opt.vote_count ?? 0) / totalVotes * 100) : null;

              return (
                <div
                  key={opt.id}
                  className={`relative overflow-hidden rounded-lg border p-3 ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                >
                  {showResults && pct !== null && (
                    <div
                      className="absolute inset-y-0 left-0 bg-blue-100 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  )}
                  <div className="relative flex items-center justify-between">
                    <span>
                      {isSelected && <span className="mr-2">✓</span>}
                      {opt.text}
                    </span>
                    {showResults && <span className="text-sm text-gray-600">{opt.vote_count} votes ({pct}%)</span>}
                  </div>
                </div>
              );
            })}
          <p className="mt-4 text-sm text-gray-500">You have already voted on this poll.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          {options
            .sort((a, b) => a.display_order - b.display_order)
            .map((opt) => (
              <label
                key={opt.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                  selectedOption === opt.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="option"
                  value={opt.id}
                  checked={selectedOption === opt.id}
                  onChange={(e) => setSelectedOption(e.target.value)}
                  className="h-4 w-4"
                />
                <span>{opt.text}</span>
              </label>
            ))}

          {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</p>}

          <button type="submit" className="btn btn-primary w-full mt-4" disabled={submitting || !selectedOption}>
            {submitting ? 'Submitting…' : 'Cast Vote'}
          </button>
        </form>
      )}
    </div>
  );
}
