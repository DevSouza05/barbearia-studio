import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/store";
import type { AppointmentStatus } from "@/lib/types";

const STATUSES: AppointmentStatus[] = [
  "pendente",
  "confirmado",
  "concluido",
  "cancelado",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await request.json()) as { status?: AppointmentStatus };
  if (!body.status || !STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const updated = await mutateDB((db) => {
    const apt = db.appointments.find((a) => a.id === id);
    if (!apt) return null;
    apt.status = body.status!;
    return apt;
  });

  if (!updated) {
    return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  }
  return NextResponse.json(updated);
}
