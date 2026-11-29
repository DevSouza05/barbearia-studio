import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutateDB, readDB } from "@/lib/store";
import { availableSlots } from "@/lib/slots";
import type { Appointment } from "@/lib/types";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const db = await readDB();
  return NextResponse.json(db.appointments);
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<Appointment>;
  const { barberId, serviceId, date, time, clientName, clientPhone, clientEmail, notes } =
    body;

  if (!barberId || !serviceId || !date || !time || !clientName || !clientPhone) {
    return NextResponse.json({ error: "Preencha todos os campos obrigatórios" }, { status: 400 });
  }

  try {
    const created = await mutateDB((db) => {
      const barber = db.barbers.find((b) => b.id === barberId && b.active);
      const service = db.services.find((s) => s.id === serviceId && s.active);
      if (!barber || !service) throw new Error("Barbeiro ou serviço inválido");

      const serviceById = new Map(db.services.map((s) => [s.id, s]));
      const slots = availableSlots({
        barber,
        service,
        date,
        appointments: db.appointments,
        serviceById,
      });
      if (!slots.includes(time)) throw new Error("Horário indisponível");

      const appointment: Appointment = {
        id: `apt-${Date.now()}`,
        barberId,
        serviceId,
        date,
        time,
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        clientEmail: (clientEmail ?? "").trim(),
        notes: (notes ?? "").trim(),
        status: "pendente",
        createdAt: new Date().toISOString(),
      };
      db.appointments.push(appointment);
      return appointment;
    });
    // envia notificação via WhatsApp para o barbeiro (não bloquante)
    try {
      const { sendWhatsAppNotificationToBarber } = await import("@/lib/notify");
      // chamada não-bloqueante; log de erro em caso de falha
      sendWhatsAppNotificationToBarber(created).catch((e) => console.error("notify failed", e));
    } catch (e) {
      console.error("notify import failed", e);
    }

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao agendar";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
