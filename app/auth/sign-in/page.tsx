"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function SignInContent() {
  const searchParams = useSearchParams();
  const next = useMemo(() => searchParams.get("next") || "/dashboard", [searchParams]);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }

    setStatus("success");
    setMessage("Check your email for the magic link.");
  }

  return (
    <main className="container-shell flex min-h-screen max-w-xl items-center py-16">
      <div className="surface-card w-full p-8 md:p-10">
        <p className="eyebrow">Sign in</p>
        <h1 className="section-title mt-3">Continue execution.</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Use a magic link to access save/resume, exports, and Pro features.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-charcoal">Email</span>
            <input
              type="email"
              required
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 outline-none"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex w-full items-center justify-center rounded-xl bg-navy px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {status === "loading" ? "Sending link..." : "Send magic link"}
          </button>
        </form>

        {message ? (
          <p className={`mt-4 text-sm ${status === "error" ? "text-red-600" : "text-muted"}`}>{message}</p>
        ) : null}
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInContent />
    </Suspense>
  );
}