"use client";

import { formatBRL, formatDateLong } from "@/lib/slots";
import {
  SERVICES_STORAGE_KEY,
  readLocalServices,
  writeLocalServices,
} from "@/lib/browser-store";
import type { Appointment, AppointmentStatus, Barber, Service } from "@/lib/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

export default function AdminPanel() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [filter, setFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [creating, setCreating] = useState(false);
  const [loadError, setLoadError] = useState("");

  async function load() {
    const [appointmentResponse, barberResponse, serviceResponse] = await Promise.all([
      fetch("/api/appointments"),
      fetch("/api/barbers"),
      fetch("/api/services"),
    ]);
    if (appointmentResponse.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (!appointmentResponse.ok || !barberResponse.ok || !serviceResponse.ok) {
      throw new Error("Não foi possível carregar os dados do painel.");
    }

    const [loadedBarbers, loadedServices] = await Promise.all([
      barberResponse.json() as Promise<Barber[]>,
      serviceResponse.json() as Promise<Service[]>,
    ]);
    setAppointments((await appointmentResponse.json()) as Appointment[]);
    setBarbers(loadedBarbers);
    setServices(readLocalServices() ?? loadedServices);
  }

  useEffect(() => {
    void Promise.resolve()
      .then(load)
      .catch((cause: unknown) => {
        setLoadError(
          cause instanceof Error
            ? cause.message
            : "Não foi possível carregar os dados do painel.",
        );
      });

    function syncLocalData(event: StorageEvent) {
      try {
        if (event.key === SERVICES_STORAGE_KEY) {
          setServices(readLocalServices() ?? []);
        }
      } catch (cause) {
        setLoadError(
          cause instanceof Error ? cause.message : "Não foi possível ler os dados locais.",
        );
      }
    }
    window.addEventListener("storage", syncLocalData);
    return () => window.removeEventListener("storage", syncLocalData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const barberMap = useMemo(() => new Map(barbers.map((b) => [b.id, b])), [barbers]);
  const serviceMap = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);

  const today = useMemo(() => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  }, []);

  const visible = appointments
    .filter((a) => (filter === "todos" ? true : a.barberId === filter))
    .filter((a) => (statusFilter === "todos" ? true : a.status === statusFilter))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  const stats = {
    today: appointments.filter((a) => a.date === today && a.status !== "cancelado").length,
    pending: appointments.filter((a) => a.status === "pendente").length,
    week: appointments.filter((a) => a.status !== "cancelado").length,
  };

  async function setStatus(id: string, status: AppointmentStatus) {
    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error || "Não foi possível atualizar o agendamento.");
      }
      const updated = (await response.json()) as Appointment;
      setAppointments((current) =>
        current.map((appointment) => (appointment.id === id ? updated : appointment)),
      );
    } catch (cause) {
      alert(cause instanceof Error ? cause.message : "Não foi possível atualizar o agendamento.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  function persistServices(updatedServices: Service[]) {
    try {
      writeLocalServices(updatedServices);
      setServices(updatedServices);
    } catch (cause) {
      alert(
        cause instanceof Error ? cause.message : "Não foi possível salvar os serviços neste navegador.",
      );
    }
  }

  function createService(payload: Partial<Service>) {
    const name = payload.name?.trim();
    if (!name) {
      alert("Informe o nome do serviço.");
      return;
    }
    try {
      const currentServices = readLocalServices() ?? services;
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
      if (currentServices.some((service) => service.id === id)) {
        alert("Já existe um serviço com esse nome.");
        return;
      }
      const service: Service = {
        id,
        name,
        description: payload.description ?? "",
        durationMin: Number(payload.durationMin ?? 30),
        price: Number(payload.price ?? 0),
        active: payload.active ?? true,
      };
      persistServices([...currentServices, service]);
      setCreating(false);
    } catch (cause) {
      alert(cause instanceof Error ? cause.message : "Não foi possível salvar o serviço.");
    }
  }

  function saveService(payload: Partial<Service>) {
    if (!payload.id) return;
    try {
      const currentServices = readLocalServices() ?? services;
      const updatedServices = currentServices.map((service) =>
        service.id === payload.id ? { ...service, ...payload } : service,
      );
      persistServices(updatedServices);
      setEditingService(null);
    } catch (cause) {
      alert(cause instanceof Error ? cause.message : "Não foi possível salvar o serviço.");
    }
  }

  function toggleService(id: string, active: boolean) {
    if (active && !confirm("Deseja desativar este serviço?")) return;
    try {
      const currentServices = readLocalServices() ?? services;
      const updatedServices = currentServices.map((service) =>
        service.id === id ? { ...service, active: !active } : service,
      );
      persistServices(updatedServices);
    } catch (cause) {
      alert(cause instanceof Error ? cause.message : "Não foi possível alterar o serviço.");
    }
  }

  return (
    <div className="min-h-screen bg-ink">
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <div>
          <Link href="/" className="font-display text-2xl">
            Studio
          </Link>
          <p className="text-[10px] uppercase tracking-[0.3em] text-gold">Painel de gestão</p>
        </div>
        <div className="flex gap-4 text-sm">
          <Link href="/agendar" className="text-mute hover:text-gold">
            Ver agendamento
          </Link>
          <button type="button" onClick={logout} className="text-mute hover:text-gold">
            Sair
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <p className="mb-6 border border-gold/30 bg-gold/5 p-4 text-sm text-mute">
          Os agendamentos ficam registrados na agenda compartilhada do servidor. As alterações de
          serviços continuam salvas apenas neste navegador.
        </p>
        {loadError && <p className="mb-6 text-sm text-red-400">{loadError}</p>}
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Hoje", stats.today, "cadeiras ocupadas"],
            ["Pendentes", stats.pending, "aguardando confirmação"],
            ["Na agenda", stats.week, "agendamentos ativos"],
          ].map(([t, n, s]) => (
            <div key={String(t)} className="border border-white/10 p-6">
              <p className="text-xs uppercase tracking-widest text-mute">{t}</p>
              <p className="font-display mt-2 text-5xl text-gold">{n}</p>
              <p className="mt-1 text-sm text-mute">{s}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-white/15 bg-ink px-3 py-2 text-sm"
          >
            <option value="todos">Todos os barbeiros</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-white/15 bg-ink px-3 py-2 text-sm"
          >
            <option value="todos">Todos os status</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Services management */}
        <section className="mt-8 border border-white/10 p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl">Serviços</h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCreating((s) => !s)}
                className="rounded border border-white/10 px-3 py-2 text-sm"
              >
                {creating ? "Cancelar" : "Adicionar serviço"}
              </button>
            </div>
          </div>

          {creating && (
            <div className="mt-4 grid gap-2 md:grid-cols-4">
              <input placeholder="Nome" className="border p-2" id="new_name" />
              <input placeholder="Duração (min)" className="border p-2" id="new_duration" />
              <input placeholder="Preço (ex: 120)" className="border p-2" id="new_price" />
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded bg-gold px-3 py-2 text-ink"
                  onClick={() => {
                    const name = (document.getElementById("new_name") as HTMLInputElement).value;
                    const duration = Number((document.getElementById("new_duration") as HTMLInputElement).value || 30);
                    const price = Number((document.getElementById("new_price") as HTMLInputElement).value || 0);
                    createService({ name, durationMin: duration, price });
                  }}
                >
                  Salvar
                </button>
                <button type="button" className="rounded border px-3 py-2" onClick={() => setCreating(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase tracking-widest text-mute">
                <tr>
                  <th className="px-4 py-2">ID</th>
                  <th className="px-4 py-2">Nome</th>
                  <th className="px-4 py-2">Duração</th>
                  <th className="px-4 py-2">Preço</th>
                  <th className="px-4 py-2">Ativo</th>
                  <th className="px-4 py-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id} className="border-b border-white/5">
                    <td className="px-4 py-3 text-mute">{s.id}</td>
                    <td className="px-4 py-3">
                      {editingService?.id === s.id ? (
                        <input
                          className="border p-1 text-sm w-full"
                          defaultValue={s.name}
                          onChange={(e) => setEditingService({ ...(editingService || {}), name: e.target.value })}
                        />
                      ) : (
                        s.name
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editingService?.id === s.id ? (
                        <input
                          className="border p-1 text-sm w-24"
                          defaultValue={String(s.durationMin)}
                          onChange={(e) => setEditingService({ ...(editingService || {}), durationMin: Number(e.target.value) })}
                        />
                      ) : (
                        `${s.durationMin} min`
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editingService?.id === s.id ? (
                        <input
                          className="border p-1 text-sm w-24"
                          defaultValue={String(s.price)}
                          onChange={(e) => setEditingService({ ...(editingService || {}), price: Number(e.target.value) })}
                        />
                      ) : (
                        <span className="text-gold">R$ {s.price}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{s.active ? "Sim" : "Não"}</td>
                    <td className="px-4 py-3">
                      {editingService?.id === s.id ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="rounded bg-gold px-3 py-1 text-ink text-xs"
                            onClick={() => saveService({ ...(editingService as Service) })}
                          >
                            Salvar
                          </button>
                          <button type="button" className="rounded border px-3 py-1 text-xs" onClick={() => setEditingService(null)}>
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button type="button" className="text-xs" onClick={() => setEditingService(s)}>
                            Editar
                          </button>
                          <button
                            type="button"
                            className="text-xs"
                            onClick={() => toggleService(s.id, s.active)}
                          >
                            {s.active ? "Desativar" : "Ativar"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-6 overflow-x-auto border border-white/10">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-widest text-mute">
              <tr>
                <th className="px-4 py-3">Quando</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Barbeiro</th>
                <th className="px-4 py-3">Serviço</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((a) => {
                const svc = serviceMap.get(a.serviceId);
                return (
                  <tr key={a.id} className="border-b border-white/5">
                    <td className="px-4 py-4">
                      <span className="block capitalize">{formatDateLong(a.date)}</span>
                      <span className="text-gold">{a.time}</span>
                    </td>
                    <td className="px-4 py-4">
                      {a.clientName}
                      <span className="block text-mute">{a.clientPhone}</span>
                    </td>
                    <td className="px-4 py-4">{barberMap.get(a.barberId)?.name}</td>
                    <td className="px-4 py-4">
                      {svc?.name}
                      <span className="block text-mute">
                        {svc ? formatBRL(svc.price) : ""}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={
                          a.status === "pendente"
                            ? "text-gold"
                            : a.status === "cancelado"
                              ? "text-red-400"
                              : a.status === "concluido"
                                ? "text-mute"
                                : "text-paper"
                        }
                      >
                        {STATUS_LABEL[a.status]}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {a.status === "pendente" && (
                          <button
                            type="button"
                            onClick={() => setStatus(a.id, "confirmado")}
                            className="text-xs uppercase tracking-widest text-gold"
                          >
                            Confirmar
                          </button>
                        )}
                        {a.status === "confirmado" && (
                          <button
                            type="button"
                            onClick={() => setStatus(a.id, "concluido")}
                            className="text-xs uppercase tracking-widest text-paper/70"
                          >
                            Concluir
                          </button>
                        )}
                        {a.status !== "cancelado" && a.status !== "concluido" && (
                          <button
                            type="button"
                            onClick={() => setStatus(a.id, "cancelado")}
                            className="text-xs uppercase tracking-widest text-red-400/80"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-mute">
                    Nenhum agendamento neste filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
