'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import toast from 'react-hot-toast';
import { authApi, apiError } from '@/lib/mediconnect';
export default function VerifyEmailPage() {
  const [state, setState] = useState<'loading'|'success'|'error'>('loading');
  useEffect(() => { const value = new URLSearchParams(window.location.search).get('token') || ''; if (!value) { setState('error'); return; } authApi.verifyEmail(value).then(() => { setState('success'); toast.success('Email verified successfully'); }).catch((error) => { setState('error'); toast.error(apiError(error)); }); }, []);
  return <main className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-3xl font-bold text-[#153d30]">{state==='loading'?'Verifying your email…':state==='success'?'Email verified':'Verification link unavailable'}</h1><p className="mt-4 text-sm text-slate-500">{state==='loading'?'Please wait while we confirm your email address.':state==='success'?'Your MediConnect account is now active. You can sign in.':'This link may have expired or already been used. Request another verification email from the login page.'}</p>{state==='success'&&<Link href="/login" className="mt-7 inline-flex rounded-xl bg-[#123f32] px-6 py-3 text-sm font-bold text-white">Continue to login</Link>}</main>;
}
