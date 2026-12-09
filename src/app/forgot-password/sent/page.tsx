'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MailCheck, RefreshCw, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiError, authApi } from '@/lib/mediconnect';

export default function ForgotPasswordSentPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const savedEmail = window.sessionStorage.getItem('mediconnect_reset_email');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  async function resendEmail() {
    if (!email) {
      toast.error('Please return to the forgot password page and enter your email again.');
      return;
    }

    setBusy(true);
    try {
      await authApi.forgotPassword(email);
      toast.success('If the account exists, a new password reset email has been sent.');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-lg items-center px-5 py-16">
      <section className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-[#28764e]">
          <MailCheck size={32} strokeWidth={1.8} />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-[#153d30]">
          Check your email
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          If an account exists with the email address below, we have sent a
          password reset link. Please check your inbox and spam folder.
        </p>

        {email ? (
          <p className="mt-4 break-all rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-[#153d30]">
            {email}
          </p>
        ) : null}

        <button
          type="button"
          onClick={resendEmail}
          disabled={busy || !email}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-[#28764e] px-5 py-3 text-sm font-bold text-[#28764e] transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={busy ? 'animate-spin' : ''} />
          {busy ? 'Sending again…' : "Didn't get the email? Resend"}
        </button>

        <Link
          href="/login"
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#123f32] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1b5944]"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>

        <p className="mt-6 text-xs leading-5 text-slate-400">
          The reset link may take a few minutes to arrive. If you do not see it,
          check your spam or junk folder.
        </p>
      </section>
    </main>
  );
}
