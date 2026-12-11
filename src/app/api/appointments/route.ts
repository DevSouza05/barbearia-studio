import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { readDB, writeDB } from "@/lib/store";
import { availableSlots } from "@/lib/slots";
import type { Appointment } from "@/lib/types";
import { sendWhatsAppNotificationToBarber } from "@/lib/notify";

export async function GET() {
  const db = await readDB();
  if (await isAdmin()) {
    return NextResponse.json(db.appointments);
  }

  return NextResponse.json(
    db.appointments.map((appointment) => ({
      id: appointment.id,
      barberId: appointment.barberId,
      serviceId: appointment.serviceId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
    })),
  );
}

export async function POST(request: Request) {
  let body: Partial<Appointment>;
  try {
    body = (await request.json()) as Partial<Appointment>;
  } catch {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const requiredStrings = [
    body.barberId,
    body.serviceId,
    body.date,
    body.time,
    body.clientName,
    body.clientPhone,
  ];
  if (requiredStrings.some((value) => typeof value !== "string" || !value.trim())) {
    return NextResponse.json(
      { error: "Preencha os dados obrigatórios do agendamento." },
      { status: 400 },
    );
  }

  const db = await readDB();
  const barber = db.barbers.find(
    (item) => item.id === body.barberId && item.active,
  );
  const service = db.services.find(
    (item) => item.id === body.serviceId && item.active,
  );
  if (!barber || !service) {
    return NextResponse.json(
      { error: "Barbeiro ou serviço indisponível." },
      { status: 400 },
    );
  }

  const slots = availableSlots({
    barber,
    service,
    date: body.date!,
    appointments: db.appointments,
    serviceById: new Map(db.services.map((item) => [item.id, item])),
  });
  if (!slots.includes(body.time!)) {
    return NextResponse.json(
      { error: "Este horário não está mais disponível. Escolha outro." },
      { status: 409 },
    );
  }

  const appointment: Appointment = {
    id: `apt-${crypto.randomUUID()}`,
    barberId: barber.id,
    serviceId: service.id,
    date: body.date!,
    time: body.time!,
    clientName: body.clientName!.trim(),
    clientPhone: body.clientPhone!.trim(),
    clientEmail: typeof body.clientEmail === "string" ? body.clientEmail.trim() : "",
    notes: typeof body.notes === "string" ? body.notes.trim() : "",
    status: "pendente",
    createdAt: new Date().toISOString(),
  };

  await writeDB({ ...db, appointments: [...db.appointments, appointment] });

  void sendWhatsAppNotificationToBarber(appointment).catch(() => {
    // Notification failures must not invalidate an already saved appointment.
  });

  return NextResponse.json(appointment, { status: 201 });
}
