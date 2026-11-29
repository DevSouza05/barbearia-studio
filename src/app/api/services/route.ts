import { NextResponse } from "next/server";
import { mutateDB, readDB } from "@/lib/store";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const db = await readDB();
  return NextResponse.json(db.services.filter((s) => s.active));
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, name, description, durationMin, price, active = true } = body;

  if (!name || typeof durationMin !== "number" || typeof price !== "number") {
    return NextResponse.json({ error: "Preencha todos os campos obrigatórios" }, { status: 400 });
  }

  const newId = id?.toString().trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

  const created = await mutateDB((db) => {
    if (db.services.find((s) => s.id === newId)) {
      throw new Error("ID já existe");
    }
    const svc = { id: newId, name, description: description || "", durationMin, price, active };
    db.services.push(svc);
    return svc;
  });

  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, ...rest } = body;
  if (!id) return NextResponse.json({ error: "id é obrigatório" }, { status: 400 });

  try {
    const updated = await mutateDB((db) => {
      const svc = db.services.find((s) => s.id === id);
      if (!svc) throw new Error("Serviço não encontrado");
      Object.assign(svc, rest);
      return svc;
    });
    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Erro" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id } = body;
  if (!id) return NextResponse.json({ error: "id é obrigatório" }, { status: 400 });

  try {
    const res = await mutateDB((db) => {
      const svc = db.services.find((s) => s.id === id);
      if (!svc) throw new Error("Serviço não encontrado");
      svc.active = false;
      return svc;
    });
    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Erro" }, { status: 400 });
  }
}
