"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError("Senha incorreta");
      return;
    }
    router.push(params.get("from") || "/admin");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Gestão</p>
        <h1 className="font-display mt-3 text-5xl">Painel</h1>
        <p className="mt-3 text-sm text-mute">
          Acesso do barbeiro / dono do Studio. Senha demo:{" "}
          <span className="text-gold">studio123</span>
        </p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          className="mt-8 w-full border border-white/15 bg-transparent px-4 py-3 outline-none focus:border-gold"
        />
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          className="mt-6 w-full bg-gold py-3 text-xs uppercase tracking-[0.3em] text-ink"
        >
          Entrar
        </button>
        <a href="/" className="mt-6 block text-center text-xs text-mute">
          ← Site
        </a>
      </form>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
