'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import OptionInput from '@/components/polls/option-input';

interface InitialData {
  id: string;
  question: string;
  deadline: string;
  visibility: 'live' | 'hidden';
  options: { text: string; display_order: number }[];
}

interface PollFormProps {
  onSuccess?: (pollId: string, shareCode: string) => void;
  initialData?: InitialData;
}

export default function PollForm({ onSuccess, initialData }: PollFormProps) {
  const isEdit = !!initialData;
  const router = useRouter();
  const [question, setQuestion] = useState(initialData?.question ?? '');
  const [options, setOptions] = useState<string[]>(
    initialData?.options.map((o) => o.text) ?? ['', ''],
  );
  const [deadline, setDeadline] = useState(
    initialData ? new Date(initialData.deadline).toISOString().slice(0, 16) : '',
  );
  const [visibility, setVisibility] = useState<'live' | 'hidden'>(initialData?.visibility ?? 'live');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleOptionChange(index: number, text: string) {
    setOptions((prev) => prev.map((o, i) => (i === index ? text : o)));
  }

  function handleRemoveOption(index: number) {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  function handleAddOption() {
    if (options.length < 20) {
      setOptions((prev) => [...prev, '']);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const body = {
      question,
      deadline: new Date(deadline).toISOString(),
      visibility,
      options: options.map((text, i) => ({ text: text.trim(), display_order: i + 1 })),
    };

    try {
      const url = isEdit ? `/api/polls/${initialData.id}` : '/api/polls';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error?.message ?? (isEdit ? 'Failed to update poll' : 'Failed to create poll'));
        return;
      }

      if (isEdit) {
        router.push(`/polls/${initialData.id}/vote`);
      } else if (onSuccess) {
        onSuccess(json.data.id, json.data.share_code);
      } else {
        router.push(`/polls/${json.data.id}?created=true`);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // Minimum datetime for the deadline picker (now + 1 min)
  const minDeadline = new Date(Date.now() + 60000).toISOString().slice(0, 16);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="question" className="label">
          Question
        </label>
        <input
          id="question"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
          required
          className="input w-full"
          placeholder="What would you like to ask?"
        />
      </div>

      <div>
        <span className="label">Options</span>
        <div className="space-y-2">
          {options.map((opt, i) => (
            <OptionInput
              key={i}
              index={i}
              value={opt}
              onChange={handleOptionChange}
              onRemove={handleRemoveOption}
              canRemove={options.length > 2}
            />
          ))}
        </div>
        {options.length < 20 && (
          <button type="button" onClick={handleAddOption} className="btn btn-secondary mt-2 text-sm">
            + Add option
          </button>
        )}
      </div>

      <div>
        <label htmlFor="deadline" className="label">
          Deadline
        </label>
        <input
          id="deadline"
          type="datetime-local"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          min={minDeadline}
          required
          className="input w-full"
        />
      </div>

      <div>
        <span className="label">Result Visibility</span>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="visibility"
              value="live"
              checked={visibility === 'live'}
              onChange={() => setVisibility('live')}
            />
            <span className="text-sm">Live results</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="visibility"
              value="hidden"
              checked={visibility === 'hidden'}
              onChange={() => setVisibility('hidden')}
            />
            <span className="text-sm">Hidden until closed</span>
          </label>
        </div>
      </div>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
        {submitting ? (isEdit ? 'Updating…' : 'Creating…') : (isEdit ? 'Update Poll' : 'Create Poll')}
      </button>
    </form>
  );
}
