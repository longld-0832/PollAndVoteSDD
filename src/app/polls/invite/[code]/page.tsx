import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isDeadlinePassed } from '@/lib/utils';

interface InvitePageProps {
  params: Promise<{ code: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { code } = await params;
  const supabase = await createClient();

  const { data: poll } = await supabase
    .from('polls')
    .select('id, deadline')
    .eq('share_code', code)
    .single();

  if (!poll) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="card p-8 text-center">
          <h1 className="text-xl font-bold text-red-600">Invalid Invite Link</h1>
          <p className="mt-2 text-gray-600">This invite link is not valid or has expired.</p>
          <a href="/" className="btn btn-primary mt-4 inline-block">
            Go Home
          </a>
        </div>
      </div>
    );
  }

  if (isDeadlinePassed(poll.deadline)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="card p-8 text-center">
          <h1 className="text-xl font-bold text-yellow-600">Poll Closed</h1>
          <p className="mt-2 text-gray-600">This poll has already closed and is no longer accepting votes.</p>
          <a href="/" className="btn btn-primary mt-4 inline-block">
            Go Home
          </a>
        </div>
      </div>
    );
  }

  redirect(`/polls/${poll.id}/vote`);
}
