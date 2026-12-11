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
      id: "victor",
      name: "Victor Rodrigues",
      nickname: "Victor",
      title: "Barbeiro",
      bio: "Cortes com atenção aos detalhes e acabamento cuidadoso.",
      image: "/barbers/victor.jpg",
      specialties: ["Corte", "Fade", "Barba","Luzes"],
      workDays: [1, 2, 3, 4, 5, 6],
      startHour: 9,
      endHour: 19,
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
    }
   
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

export async function readDB(): Promise<DB> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    return JSON.parse(raw) as DB;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return seed();
    }
    throw error;
  }
}

export async function writeDB(db: DB): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, `${JSON.stringify(db, null, 2)}\n`, "utf8");
}
