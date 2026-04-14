'use client';

import { useState } from 'react';
import PollForm from '@/components/polls/poll-form';
import ShareLink from '@/components/polls/share-link';

export default function CreatePollPage() {
  const [shareCode, setShareCode] = useState<string | null>(null);

  if (shareCode) {
    return (
      <div className="mx-auto max-w-lg py-10 px-4">
        <div className="mb-6 rounded-md bg-green-50 p-4 text-green-700">
          <p className="font-medium">Poll created successfully!</p>
        </div>
        <ShareLink shareCode={shareCode} />
        <div className="mt-4 flex gap-2">
          <button onClick={() => setShareCode(null)} className="btn btn-secondary">
            Create another
          </button>
          <a href="/" className="btn btn-primary">
            Go to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg py-10 px-4">
      <h1 className="mb-6 text-2xl font-bold">Create a Poll</h1>
      <PollForm onSuccess={(_id, code) => setShareCode(code)} />
    </div>
  );
}
