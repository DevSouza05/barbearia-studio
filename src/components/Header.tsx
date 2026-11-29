"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function Header() {
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // lock body scroll when mobile menu is open
    if (typeof document === "undefined") return;
    if (menuOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev || "";
      };
    }
    return;
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid
          ? "bg-ink/85 backdrop-blur-md border-b border-white/10"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl tracking-wide">Corte</span>
          <span className="text-[10px] uppercase tracking-[0.35em] text-gold">
            do Zaca
          </span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm tracking-wide text-paper/80 md:flex">
          <a href="/#oficio" className="hover:text-gold transition-colors">
            O ofício
          </a>
          <a href="/#servicos" className="hover:text-gold transition-colors">
            Serviços
          </a>
          <a href="/#mestres" className="hover:text-gold transition-colors">
            Barbeiro
          </a>
          {/* <Link href="/admin" className="hover:text-gold transition-colors">
            Gestão
          </Link> */}
        </nav>
        <button
          aria-label="Abrir menu"
          className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-md text-paper/90"
          onClick={() => setMenuOpen((s) => !s)}
        >
          {menuOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
              <path fillRule="evenodd" d="M6.72 5.47a.75.75 0 011.06-1.06L12 8.59l4.22-4.18a.75.75 0 111.06 1.06L13.06 9.65l4.22 4.18a.75.75 0 11-1.06 1.06L12 10.71l-4.22 4.18a.75.75 0 11-1.06-1.06l4.22-4.18L6.72 5.47z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
              <path fillRule="evenodd" d="M4.5 6.75a.75.75 0 01.75-.75h13.5a.75.75 0 010 1.5H5.25a.75.75 0 01-.75-.75zm0 5a.75.75 0 01.75-.75h13.5a.75.75 0 010 1.5H5.25a.75.75 0 01-.75-.75zm.75 5.25a.75.75 0 000 1.5h13.5a.75.75 0 000-1.5H5.25z" clipRule="evenodd" />
            </svg>
          )}
        </button>
        <Link
          href="/agendar"
          className="rounded-full border border-gold/60 bg-gold/10 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold-soft transition hover:bg-gold hover:text-ink"
        >
          Agendar
        </Link>
      </div>
      {menuOpen && (
        <nav className="md:hidden absolute left-0 right-0 top-full z-40 border-t border-white/5 bg-ink/95">
          <div className="mx-auto max-w-7xl px-6 py-4 flex flex-col gap-3">
            <a href="/#oficio" className="py-2 hover:text-gold transition-colors" onClick={() => setMenuOpen(false)}>
              O ofício
            </a>
            <a href="/#servicos" className="py-2 hover:text-gold transition-colors" onClick={() => setMenuOpen(false)}>
              Serviços
            </a>
            <a href="/#mestres" className="py-2 hover:text-gold transition-colors" onClick={() => setMenuOpen(false)}>
              Barbeiros
            </a>
            <Link href="/admin" className="py-2 hover:text-gold transition-colors" onClick={() => setMenuOpen(false)}>
              Gestão
            </Link>
            <Link
              href="/agendar"
              className="mt-2 inline-block rounded-full border border-gold/60 bg-gold/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-gold-soft transition hover:bg-gold hover:text-ink"
              onClick={() => setMenuOpen(false)}
            >
              Agendar
            </Link>
          </div>
        </nav>
      )}
      <div className="scroll-progress h-[2px] bg-gold" />
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink px-6 py-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-4xl">Barbearia do Zaca</p>
          <p className="mt-2 max-w-sm text-sm text-mute">
          Rua Professor Domingos Aulicínio - Cidade Náutica, São Vicente. Ter a sáb, das 9h às
            19h.
          </p>
        </div>
        <div className="flex gap-6 text-sm text-paper/70">
          <Link href="/agendar" className="hover:text-gold">
            Agendar
          </Link>
          <Link href="/admin" className="hover:text-gold">
            Painel
          </Link>
        </div>
      </div>
    </footer>
  );
}
