import { promises as fs } from "fs";
import path from "path";
import type { Appointment, Barber, DB, Service } from "./types";

const DATA_PATH = path.join(process.cwd(), "data", "db.json");

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function seed(): DB {
  const today = new Date();
  const d0 = isoDate(today);
  const d1 = isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1));

  const barbers: Barber[] = [
    {
      id: "rafael",
      name: "Rafael Moura",
      nickname: "Rafa",
      title: "Master Barber",
      bio: "Quinze anos de tesoura. Fade preciso, clássico impecável e um ritual que começa no olhar.",
      image:
        "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1200&q=80",
      specialties: ["Fade", "Clássico", "Navalha"],
      workDays: [1, 2, 3, 4, 5, 6],
      startHour: 9,
      endHour: 19,
      active: true,
    },
    {
      id: "camila",
      name: "Camila Nunes",
      nickname: "Cami",
      title: "Tesoura & Textura",
      bio: "Cortes contemporâneos com acabamento de atelier. Textura, movimento e um toque de ousadia.",
      image:
        "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1200&q=80",
      specialties: ["Tesoura", "Textura", "Design"],
      workDays: [1, 2, 3, 4, 5],
      startHour: 10,
      endHour: 19,
      active: true,
    },
    {
      id: "diego",
      name: "Diego Alves",
      nickname: "Di",
      title: "Barba & Ritual",
      bio: "Toalha quente, óleos e navalha. A barba como cerimônia — não como detalhe.",
      image:
        "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80",
      specialties: ["Barba", "Hot towel", "Clássico"],
      workDays: [2, 3, 4, 5, 6],
      startHour: 9,
      endHour: 18,
      active: true,
    },
  ];

  const services: Service[] = [
    {
      id: "classico",
      name: "Corte clássico",
      description: "Tesoura, pente e acabamento na navalha. O essencial, elevado.",
      durationMin: 45,
      price: 70,
      active: true,
    },
    {
      id: "fade",
      name: "Fade premium",
      description: "Degradê preciso, skin fade ou mid. Simetria e detalhe.",
      durationMin: 50,
      price: 85,
      active: true,
    },
    {
      id: "barba",
      name: "Barba completa",
      description: "Toalha quente, óleo, navalha e bálsamo. Ritual completo.",
      durationMin: 30,
      price: 45,
      active: true,
    },
    {
      id: "combo",
      name: "Corte + barba",
      description: "A experiência completa. Corte, barba e acabamento de atelier.",
      durationMin: 75,
      price: 110,
      active: true,
    },
    {
      id: "ritual",
      name: "Ritual Studio",
      description: "Corte, barba, hidratação e massagem. Para quem não tem pressa.",
      durationMin: 90,
      price: 160,
      active: true,
    },
  ];

  const appointments: Appointment[] = [
    {
      id: "apt-seed-1",
      barberId: "rafael",
      serviceId: "fade",
      date: d0,
      time: "10:00",
      clientName: "Lucas Ferreira",
      clientPhone: "(11) 98888-1010",
      clientEmail: "lucas@email.com",
      notes: "",
      status: "confirmado",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-seed-2",
      barberId: "camila",
      serviceId: "classico",
      date: d0,
      time: "14:00",
      clientName: "Pedro Lima",
      clientPhone: "(11) 97777-2020",
      clientEmail: "pedro@email.com",
      notes: "Prefere tesoura",
      status: "pendente",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-seed-3",
      barberId: "diego",
      serviceId: "combo",
      date: d1,
      time: "11:30",
      clientName: "André Costa",
      clientPhone: "(11) 96666-3030",
      clientEmail: "andre@email.com",
      notes: "",
      status: "confirmado",
      createdAt: new Date().toISOString(),
    },
  ];

  return { barbers, services, appointments };
}

async function ensureFile() {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  try {
    await fs.access(DATA_PATH);
  } catch {
    await fs.writeFile(DATA_PATH, JSON.stringify(seed(), null, 2), "utf8");
  }
}

export async function readDB(): Promise<DB> {
  await ensureFile();
  const raw = await fs.readFile(DATA_PATH, "utf8");
  return JSON.parse(raw) as DB;
}

let queue: Promise<unknown> = Promise.resolve();

export function mutateDB<T>(fn: (db: DB) => T): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDB();
    const result = fn(db);
    await fs.writeFile(DATA_PATH, JSON.stringify(db, null, 2), "utf8");
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
