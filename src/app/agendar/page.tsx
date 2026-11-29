"use client";

import { Header, Footer } from "@/components/Header";
import { formatBRL, formatDateLong, pad } from "@/lib/slots";
import type { Barber, Service } from "@/lib/types";
import { useEffect, useMemo, useState } from "react";

const STEPS = ["Serviço", "Barbeiro", "Horário", "Seus dados"];

function nextDays(n: number) {
  const out: string[] = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    out.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  }
  return out;
}

export default function AgendarPage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-6 pb-24 pt-28 md:px-10">
        <BookingWizard />
      </main>
      <Footer />
    </>
  );
}

function BookingWizard() {
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [barberId, setBarberId] = useState("");
  const [date, setDate] = useState(nextDays(1)[0]);
  const [slots, setSlots] = useState<string[]>([]);
  const [time, setTime] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const service = services.find((s) => s.id === serviceId);
  const barber = barbers.find((b) => b.id === barberId);
  const days = useMemo(() => nextDays(14), []);

  useEffect(() => {
    Promise.all([
      fetch("/api/services").then((r) => r.json()),
      fetch("/api/barbers").then((r) => r.json()),
    ]).then(([s, b]) => {
      setServices(s);
      setBarbers(b);
    });
  }, []);

  useEffect(() => {
    if (!barberId || !serviceId || !date) return;
    setLoadingSlots(true);
    setTime("");
    fetch(`/api/slots?barberId=${barberId}&serviceId=${serviceId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .finally(() => setLoadingSlots(false));
  }, [barberId, serviceId, date]);

  async function confirm() {
    setError("");
    setSubmitting(true);
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        barberId,
        serviceId,
        date,
        time,
        clientName,
        clientPhone,
        clientEmail,
        notes,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Não foi possível agendar");
      return;
    }
    setDone(true);
  }

  if (done && service && barber) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Confirmado</p>
        <h1 className="font-display mt-4 text-5xl">Até já.</h1>
        <p className="mt-6 text-paper/70">
          {service.name} com {barber.name}
          <br />
          {formatDateLong(date)} às {time}
        </p>
        <p className="mt-4 text-sm text-mute">
          O Studio confirma pelo painel. Chegue 5 minutos antes.
        </p>
        <a
          href="/"
          className="mt-10 inline-block text-xs uppercase tracking-[0.25em] text-gold"
        >
          Voltar ao início
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-xs uppercase tracking-[0.4em] text-gold">Reserva</p>
      <h1 className="font-display mt-3 text-5xl md:text-7xl">Agende seu horário</h1>
      <div className="mt-10 flex gap-2">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => i < step && setStep(i)}
            className={`flex-1 border-t pt-3 text-left text-[11px] uppercase tracking-widest ${
              i <= step ? "border-gold text-gold" : "border-white/15 text-mute"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-12">
        {step === 0 && (
          <div className="grid gap-4">
            {services.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setServiceId(s.id);
                  setStep(1);
                }}
                className={`flex items-center justify-between border px-6 py-6 text-left transition ${
                  serviceId === s.id
                    ? "border-gold bg-gold/10"
                    : "border-white/10 hover:border-gold/50"
                }`}
              >
                <div>
                  <p className="font-display text-3xl">{s.name}</p>
                  <p className="mt-1 text-sm text-mute">
                    {s.description} · {s.durationMin} min
                  </p>
                </div>
                <p className="text-gold">{formatBRL(s.price)}</p>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-6 md:grid-cols-3">
            {barbers.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setBarberId(b.id);
                  setStep(2);
                }}
                className={`overflow-hidden border text-left transition ${
                  barberId === b.id
                    ? "border-gold"
                    : "border-white/10 hover:border-gold/50"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.image} alt="" className="h-56 w-full object-cover" />
                <div className="p-5">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-gold">
                    {b.title}
                  </p>
                  <p className="font-display mt-1 text-2xl">{b.name}</p>
                  <p className="mt-2 text-sm text-mute">{b.bio}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex gap-2 overflow-x-auto pb-4">
              {days.map((d) => {
                const [y, m, day] = d.split("-").map(Number);
                const label = new Date(y, m - 1, day);
                const wd = label.toLocaleDateString("pt-BR", { weekday: "short" });
                const closed = barber && !barber.workDays.includes(label.getDay());
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={closed}
                    onClick={() => setDate(d)}
                    className={`min-w-[76px] border px-3 py-3 text-center text-sm disabled:opacity-30 ${
                      date === d ? "border-gold bg-gold/15" : "border-white/10"
                    }`}
                  >
                    <span className="block text-[10px] uppercase text-mute">{wd}</span>
                    <span className="font-display text-2xl">{day}</span>
                  </button>
                );
              })}
            </div>
            {loadingSlots ? (
              <p className="mt-8 text-mute">Buscando horários…</p>
            ) : slots.length === 0 ? (
              <p className="mt-8 text-mute">
                Sem horários neste dia. Tente outra data ou outro barbeiro.
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {slots.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTime(t);
                      setStep(3);
                    }}
                    className={`border py-3 text-sm ${
                      time === t ? "border-gold bg-gold text-ink" : "border-white/15 hover:border-gold"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setStep(1)}
              className="mt-8 text-xs uppercase tracking-widest text-mute"
            >
              ← Trocar barbeiro
            </button>
          </div>
        )}

        {step === 3 && (
          <form
            className="max-w-lg space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              confirm();
            }}
          >
            <div className="border border-gold/30 bg-gold/5 p-5 text-sm">
              <p className="text-gold">{service?.name}</p>
              <p className="mt-1">
                {barber?.name} · {formatDateLong(date)} · {time}
              </p>
            </div>
            <label className="block text-sm">
              Nome
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 outline-none focus:border-gold"
              />
            </label>
            <label className="block text-sm">
              WhatsApp
              <input
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 outline-none focus:border-gold"
              />
            </label>
            <label className="block text-sm">
              E-mail (opcional)
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 outline-none focus:border-gold"
              />
            </label>
            <label className="block text-sm">
              Observação
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 outline-none focus:border-gold"
              />
            </label>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gold py-4 text-xs uppercase tracking-[0.3em] text-ink disabled:opacity-50"
            >
              {submitting ? "Reservando…" : "Confirmar agendamento"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
