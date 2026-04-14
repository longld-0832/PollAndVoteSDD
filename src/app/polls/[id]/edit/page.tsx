import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PollForm from '@/components/polls/poll-form';

interface EditPollPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPollPage({ params }: EditPollPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: poll } = await supabase
    .from('polls')
    .select('*')
    .eq('id', id)
    .single();

  if (!poll || poll.owner_id !== user.id) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="card p-8 text-center">
          <h1 className="text-xl font-bold text-red-600">Not Found or Unauthorized</h1>
          <p className="mt-2 text-gray-600">You cannot edit this poll.</p>
          <a href="/" className="btn btn-primary mt-4 inline-block">Go Home</a>
        </div>
      </div>
    );
  }

  // Check if votes exist
  const { count } = await supabase
    .from('votes')
    .select('*', { count: 'exact', head: true })
    .eq('poll_id', id);

  if (count && count > 0) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="card p-8 text-center">
          <h1 className="text-xl font-bold text-yellow-600">Cannot Edit</h1>
          <p className="mt-2 text-gray-600">This poll already has votes and cannot be edited.</p>
          <a href="/" className="btn btn-primary mt-4 inline-block">Go Home</a>
        </div>
      </div>
    );
  }

  const { data: options } = await supabase
    .from('options')
    .select('id, text, display_order')
    .eq('poll_id', id)
    .order('display_order');

  const initialData = {
    id: poll.id,
    question: poll.question,
    deadline: poll.deadline,
    visibility: poll.visibility as 'live' | 'hidden',
    options: (options ?? []).map((o) => ({ text: o.text, display_order: o.display_order })),
  };

  return (
    <div className="mx-auto max-w-lg py-10 px-4">
      <h1 className="mb-6 text-2xl font-bold">Edit Poll</h1>
      <PollForm initialData={initialData} />
    </div>
  );
}
