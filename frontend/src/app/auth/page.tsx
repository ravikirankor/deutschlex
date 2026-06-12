'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/providers/AuthProvider';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signUp, verifyEmail, resendVerificationEmail } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup' | 'verify'>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'signin',
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);

    try {
      if (mode === 'verify') {
        await verifyEmail(email, otp);
        router.push('/learn');
        return;
      }

      if (mode === 'signup') {
        const result = await signUp(email, password, name);
        if (result.needsVerification) {
          setNotice(result.message || 'Account created. Enter the verification code from your email.');
          setMode('verify');
          return;
        }
      } else {
        await signIn(email, password);
      }
      router.push('/learn');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed.';
      if (/verification required|verify/i.test(message)) {
        setMode('verify');
        setNotice('Enter the verification code from your email to activate this account.');
      } else if (/already exists/i.test(message)) {
        setMode('verify');
        setNotice('That account already exists. If you just signed up, enter the verification code from your email. Otherwise switch back to Login.');
      }
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      await resendVerificationEmail(email);
      setNotice('Verification email sent again. Use the latest code.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl items-center px-4 py-10">
      <section className="grid w-full gap-8 md:grid-cols-[1fr_420px] md:items-center">
        <div>
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-blue-400">
            Personal German memory
          </p>
          <h1 className="font-playfair text-4xl font-bold text-white sm:text-5xl">
            Keep every word you learn in your own space.
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-400">
            Save words from the dictionary, review them with memory cards, and
            earn points from daily exams built from your own vocabulary.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-slate-300 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
              Save words
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
              Track progress
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
              Daily points
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-slate-800 bg-slate-900/80 p-6"
        >
          <div className="mb-6 flex rounded-lg border border-slate-700 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                mode === 'signin' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                mode === 'signup' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign up
            </button>
          </div>

          {mode === 'verify' && (
            <div className="mb-5 rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
              <h2 className="font-semibold text-white">Verify your email</h2>
              <p className="mt-1 text-sm text-blue-100">
                Enter the code sent to {email || 'your email address'}.
              </p>
            </div>
          )}

          {mode === 'signup' && (
            <label className="mb-4 block">
              <span className="mb-1 block text-sm text-slate-400">Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition-colors focus:border-blue-500"
                placeholder="Your name"
              />
            </label>
          )}

          <label className="mb-4 block">
            <span className="mb-1 block text-sm text-slate-400">Email</span>
            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition-colors focus:border-blue-500"
              placeholder="you@example.com"
            />
          </label>

          <label className="mb-5 block">
            <span className="mb-1 block text-sm text-slate-400">Password</span>
            <input
              required={mode !== 'verify'}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={mode === 'verify'}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition-colors focus:border-blue-500"
              placeholder="At least 8 characters"
            />
          </label>

          {mode === 'verify' && (
            <label className="mb-5 block">
              <span className="mb-1 block text-sm text-slate-400">Verification code</span>
              <input
                required
                inputMode="numeric"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition-colors focus:border-blue-500"
                placeholder="6-digit code"
              />
            </label>
          )}

          {error && (
            <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          {notice && (
            <p className="mb-4 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm text-blue-100">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-500 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create account'
                : mode === 'verify'
                  ? 'Verify and continue'
                  : 'Login'}
          </button>

          {mode === 'verify' && (
            <div className="mt-3 flex items-center justify-between gap-3 text-sm">
              <button
                type="button"
                onClick={handleResend}
                disabled={!email || isSubmitting}
                className="text-blue-400 hover:underline disabled:cursor-not-allowed disabled:text-slate-600"
              >
                Resend code
              </button>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setNotice('');
                  setMode('signin');
                }}
                className="text-slate-400 hover:text-white"
              >
                Back to login
              </button>
            </div>
          )}

          {mode === 'signin' && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setNotice('Enter the verification code from your email.');
                setMode('verify');
              }}
              className="mt-3 w-full text-center text-sm text-slate-400 hover:text-white"
            >
              I have a verification code
            </button>
          )}

          <p className="mt-4 text-center text-sm text-slate-500">
            <Link href="/search" className="text-blue-400 hover:underline">
              Continue searching without login
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthContent />
    </Suspense>
  );
}
