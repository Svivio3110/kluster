"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { KlusterLogo } from "@/components/brand/logo";
import { useStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const signIn = useStore((s) => s.signIn);
  const hydrated = useStore((s) => s.hydrated);
  const currentUser = useStore((s) => s.currentUser);

  const [email, setEmail] = useState("rviv@kluster.app");
  const [pwd, setPwd] = useState("demo");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (hydrated && currentUser) router.replace("/inbox");
  }, [hydrated, currentUser, router]);

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setTimeout(() => {
      signIn(email);
      router.push("/inbox");
    }, 500);
  };

  return (
    <div className="flex min-h-screen w-full">
      <div className="flex w-full items-center justify-center bg-white px-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          <KlusterLogo size={40} />
          <h1 className="mt-8 text-2xl font-semibold text-ink-900">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Sign in to your Kluster workspace. Connect WhatsApp numbers from inside.
          </p>
          <form className="mt-6 space-y-3" onSubmit={handle}>
            <div>
              <label className="label">Work email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input mt-1"
                required
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="label">Password</label>
                <Link href="#" className="text-xs text-brand-700 hover:underline">
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                className="input mt-1"
                required
              />
            </div>
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </button>
          </form>
          <p className="mt-6 rounded-md bg-brand-50 px-3 py-2 text-xs text-brand-800">
            🪄 Demo: any email/password works. Once signed in, head to <strong>Numbers</strong> to connect WhatsApp accounts via QR.
          </p>
          <p className="mt-6 text-center text-xs text-ink-500">
            New to Kluster?{" "}
            <Link href="/signup" className="text-brand-700 hover:underline">
              Create a workspace
            </Link>
          </p>
        </div>
      </div>
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-700 p-12 text-white">
        <div className="max-w-md">
          <p className="text-xs uppercase tracking-widest text-white/70">
            WhatsApp Business CRM
          </p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight">
            One dashboard. Many WhatsApp numbers. Your whole team.
          </h2>
          <p className="mt-4 text-sm text-white/85">
            Connect unlimited WhatsApp Business numbers and route them into a single shared
            inbox. Assign, automate, broadcast, and analyze across all of them.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-white/90">
            <li>📱 Multi-number connection (QR-paired)</li>
            <li>✅ Shared team inbox across all numbers</li>
            <li>🤖 AI replies, summaries, lead scoring</li>
            <li>📣 Broadcasts to labeled audiences</li>
            <li>📊 Per-number and team analytics</li>
            <li>📲 Installable as a PWA on your phone</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
