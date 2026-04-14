import { Suspense } from 'react';
import LoginForm from '@/components/auth/login-form';

export const metadata = {
  title: 'Log In — Poll & Voting',
};

export default function LoginPage() {
  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
        <svg className="h-7 w-7 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      </div>
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Welcome to Poll & Voting</h1>
      <p className="mb-8 text-sm text-gray-500">
        Sign in with your Google account to create polls, vote, and more.
      </p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
