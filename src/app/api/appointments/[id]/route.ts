import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { readDB, writeDB } from "@/lib/store";
import type { AppointmentStatus } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  let body: { status?: AppointmentStatus };
  try {
    body = (await request.json()) as { status?: AppointmentStatus };
  } catch {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const allowed: AppointmentStatus[] = [
    "pendente",
    "confirmado",
    "concluido",
    "cancelado",
  ];
  if (!body.status || !allowed.includes(body.status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const { id } = await context.params;
  const db = await readDB();
  const appointment = db.appointments.find((item) => item.id === id);
  if (!appointment) {
    return NextResponse.json(
      { error: "Agendamento não encontrado" },
      { status: 404 },
    );
  }

  const updated = { ...appointment, status: body.status };
  await writeDB({
    ...db,
    appointments: db.appointments.map((item) =>
      item.id === id ? updated : item,
    ),
  });
  return NextResponse.json(updated);
}
