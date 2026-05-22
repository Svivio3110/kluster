"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KlusterLogo } from "@/components/brand/logo";
import { useStore } from "@/lib/store";

export default function SignupPage() {
  const router = useRouter();
  const signIn = useStore((s) => s.signIn);
  const upsertUser = useStore((s) => s.upsertUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [workspace, setWorkspace] = useState("");

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      const u = upsertUser({ name, email, role: "owner", status: "online" });
      signIn(u.email);
      router.push("/inbox");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-50 to-brand-50 p-6">
      <div className="card w-full max-w-md p-8">
        <KlusterLogo size={40} />
        <h1 className="mt-6 text-2xl font-semibold text-ink-900">
          Get started in 60 seconds
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          No credit card. No backend in the demo — your data stays local.
        </p>
        <form className="mt-6 space-y-3" onSubmit={handle}>
          <div>
            <label className="label">Your name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input mt-1"
              required
            />
          </div>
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
            <label className="label">Workspace name</label>
            <input
              value={workspace}
              onChange={(e) => setWorkspace(e.target.value)}
              placeholder="e.g. Acme Co"
              className="input mt-1"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Create workspace
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-ink-500">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
