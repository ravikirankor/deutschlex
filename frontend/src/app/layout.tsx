import type { Metadata } from 'next';
import './globals.css';
import QueryProvider from '@/providers/QueryProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'DeutschLex — German Lexical Intelligence',
  description:
    'Instant articles, genders, declensions, conjugations, and AI grammar explanations for any German word.',
  keywords: ['German', 'dictionary', 'grammar', 'articles', 'conjugation', 'declension'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <QueryProvider>
          <AuthProvider>
            <Header />
            <main>{children}</main>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
