'use client';

import { useState } from 'react';

interface ShareLinkProps {
  shareCode: string;
}

export default function ShareLink({ shareCode }: ShareLinkProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/polls/invite/${shareCode}`;

  async function handleCopy() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="card p-4">
      <p className="mb-2 text-sm font-medium text-gray-700">Share this link with participants:</p>
      <div className="flex items-center gap-2">
        <input
          type="text"
          readOnly
          value={shareUrl}
          className="input flex-1 bg-gray-50 text-sm"
          onClick={(e) => (e.target as HTMLInputElement).select()}
        />
        <button onClick={handleCopy} className="btn btn-primary whitespace-nowrap text-sm">
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
