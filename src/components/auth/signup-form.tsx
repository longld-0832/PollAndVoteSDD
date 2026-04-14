'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { signup } from '@/app/(auth)/signup/actions';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary w-full" disabled={pending}>
      {pending ? 'Signing up…' : 'Sign Up'}
    </button>
  );
}

export type SignupState = {
  error?: string;
  message?: string;
};

export default function SignupForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') ?? '';
  const [state, formAction] = useFormState<SignupState, FormData>(signup, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="input w-full"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="input w-full"
          placeholder="At least 8 characters"
        />
      </div>

      {state?.error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">{state.error}</p>
      )}

      {state?.message && (
        <p className="rounded-md bg-green-50 p-3 text-sm text-green-600">{state.message}</p>
      )}

      <SubmitButton />

      <p className="text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
          Log in
        </Link>
      </p>
    </form>
  );
}
