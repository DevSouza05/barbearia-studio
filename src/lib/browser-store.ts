import type { Appointment, AppointmentStatus, Service } from "./types";

export const APPOINTMENTS_STORAGE_KEY = "barbearia-studio:appointments";
export const SERVICES_STORAGE_KEY = "barbearia-studio:services";

type BrowserStorage = Pick<Storage, "getItem" | "setItem">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAppointmentStatus(value: unknown): value is AppointmentStatus {
  return (
    value === "pendente" ||
    value === "confirmado" ||
    value === "concluido" ||
    value === "cancelado"
  );
}

function isAppointment(value: unknown): value is Appointment {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.barberId === "string" &&
    typeof value.serviceId === "string" &&
    typeof value.date === "string" &&
    typeof value.time === "string" &&
    typeof value.clientName === "string" &&
    typeof value.clientPhone === "string" &&
    typeof value.clientEmail === "string" &&
    typeof value.notes === "string" &&
    isAppointmentStatus(value.status) &&
    typeof value.createdAt === "string"
  );
}

function isService(value: unknown): value is Service {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.durationMin === "number" &&
    typeof value.price === "number" &&
    typeof value.active === "boolean"
  );
}

function readList<T>(
  storage: BrowserStorage,
  key: string,
  isItem: (value: unknown) => value is T,
): T[] | null {
  const raw = storage.getItem(key);
  if (raw === null) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Os dados salvos neste navegador estão inválidos. Limpe o armazenamento local para continuar.");
  }

  if (!Array.isArray(value) || !value.every(isItem)) {
    throw new Error("Os dados salvos neste navegador têm um formato inválido.");
  }
  return value;
}

export function readLocalAppointments(
  storage: BrowserStorage = window.localStorage,
): Appointment[] {
  return readList(storage, APPOINTMENTS_STORAGE_KEY, isAppointment) ?? [];
}

export function writeLocalAppointments(
  appointments: Appointment[],
  storage: BrowserStorage = window.localStorage,
) {
  storage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(appointments));
}

export function readLocalServices(
  storage: BrowserStorage = window.localStorage,
): Service[] | null {
  return readList(storage, SERVICES_STORAGE_KEY, isService);
}

export function writeLocalServices(
  services: Service[],
  storage: BrowserStorage = window.localStorage,
) {
  storage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(services));
}

export function updateLocalAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  storage: BrowserStorage = window.localStorage,
): Appointment[] {
  const appointments = readLocalAppointments(storage);
  const appointment = appointments.find((item) => item.id === id);
  if (!appointment) throw new Error("Agendamento não encontrado neste navegador.");

  appointment.status = status;
  writeLocalAppointments(appointments, storage);
  return appointments;
}
