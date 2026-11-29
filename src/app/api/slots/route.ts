import { NextResponse } from "next/server";
import { readDB } from "@/lib/store";
import { availableSlots } from "@/lib/slots";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const barberId = searchParams.get("barberId");
  const serviceId = searchParams.get("serviceId");
  const date = searchParams.get("date");

  if (!barberId || !serviceId || !date) {
    return NextResponse.json(
      { error: "barberId, serviceId e date são obrigatórios" },
      { status: 400 },
    );
  }

  const db = await readDB();
  const barber = db.barbers.find((b) => b.id === barberId);
  const service = db.services.find((s) => s.id === serviceId);
  if (!barber || !service) {
    return NextResponse.json({ error: "Barbeiro ou serviço inválido" }, { status: 404 });
  }

  const serviceById = new Map(db.services.map((s) => [s.id, s]));
  const slots = availableSlots({
    barber,
    service,
    date,
    appointments: db.appointments,
    serviceById,
  });

  return NextResponse.json({ slots, workDays: barber.workDays });
}
