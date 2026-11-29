import type { Appointment, Barber, Service } from "./types";

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function timeToMin(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minToTime(min: number) {
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
}

export function weekdayOf(date: string) {
  const [y, mo, d] = date.split("-").map(Number);
  return new Date(y, mo - 1, d).getDay();
}

function overlaps(aStart: number, aDur: number, bStart: number, bDur: number) {
  return aStart < bStart + bDur && bStart < aStart + aDur;
}

export function availableSlots(params: {
  barber: Barber;
  service: Service;
  date: string;
  appointments: Appointment[];
  now?: Date;
  serviceById: Map<string, Service>;
}) {
  const { barber, service, date, appointments, serviceById } = params;
  const now = params.now ?? new Date();
  const weekday = weekdayOf(date);

  if (!barber.active || !barber.workDays.includes(weekday)) return [];

  const start = barber.startHour * 60;
  const end = barber.endHour * 60;
  const busy = appointments
    .filter(
      (a) =>
        a.barberId === barber.id &&
        a.date === date &&
        a.status !== "cancelado",
    )
    .map((a) => {
      const dur = serviceById.get(a.serviceId)?.durationMin ?? 45;
      return { start: timeToMin(a.time), dur };
    });

  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const slots: string[] = [];
  for (let t = start; t + service.durationMin <= end; t += 30) {
    if (date < todayIso) continue;
    if (date === todayIso && t <= nowMin + 20) continue;
    const taken = busy.some((b) => overlaps(t, service.durationMin, b.start, b.dur));
    if (!taken) slots.push(minToTime(t));
  }
  return slots;
}

export function formatBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDateLong(date: string) {
  const [y, mo, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date(y, mo - 1, d));
}
