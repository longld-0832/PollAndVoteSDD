import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Poll & Voting',
  description: 'Create polls, invite participants, and vote in real time',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  );
}
