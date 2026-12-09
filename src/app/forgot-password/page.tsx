"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authApi, apiError } from "@/lib/mediconnect";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);

    try {
      await authApi.forgotPassword(email.trim());

      // Keep the address for the confirmation/resend screen without putting
      // the user's email address in the URL.
      window.sessionStorage.setItem("mediconnect_reset_email", email.trim());
      router.push("/forgot-password/sent");
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-5 py-20">
      <div className="rounded-3xl border border-slate-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-[#153d30]">Forgot password?</h1>
        <p className="mt-2 text-sm text-slate-500">
          Enter your account email and we will send a secure reset link.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email address"
            autoComplete="email"
            className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#123f32] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>

        <Link
          href="/login"
          className="mt-5 block text-center text-sm font-semibold text-[#28764e]"
        >
          Back to login
        </Link>
      </div>
    </main>
  );
}
