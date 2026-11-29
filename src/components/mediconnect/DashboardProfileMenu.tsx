'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, UserRound } from 'lucide-react';

export default function DashboardProfileMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setEmail(localStorage.getItem('mediconnect_email') || '');
    setRole(localStorage.getItem('mediconnect_role') || '');
    setFullName([localStorage.getItem('mediconnect_first_name'), localStorage.getItem('mediconnect_last_name')].filter(Boolean).join(' '));
  }, []);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" onClick={() => router.push('/profile')} onFocus={() => setOpen(true)} aria-label="Open profile" aria-expanded={open}
        className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#4e8848] hover:text-[#28764e]">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#eaf3eb] text-[#28764e]"><UserRound size={17}/></span>
        <span className="hidden sm:inline">Account</span><ChevronDown size={15}/>
      </button>
      {open && <div className="absolute right-0 top-full z-50 w-64 pt-2" onMouseEnter={() => setOpen(true)}>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Signed in as</p>
          <p className="mt-2 text-sm font-semibold text-slate-800">{fullName || 'MediConnect user'}</p><p className="mt-1 break-all text-xs text-slate-500">{email}</p>
          <p className="mt-1 text-xs text-slate-500">{role === 'DOCTOR' ? 'Doctor account' : role === 'PATIENT' ? 'Patient account' : 'Account'}</p>
          <button type="button" onClick={() => router.push('/profile')} className="mt-4 w-full rounded-xl bg-[#123f32] px-4 py-3 text-left text-sm font-bold text-white hover:bg-[#1b5944]">View profile and settings</button>
        </div>
      </div>}
    </div>
  );
}
