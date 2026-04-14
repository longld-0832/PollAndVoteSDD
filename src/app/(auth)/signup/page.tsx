import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Sign Up — Poll & Voting',
};

export default function SignupPage() {
  redirect('/login');
}
