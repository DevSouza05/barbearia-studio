import { describe, expect, it } from "vitest";
import {
  readLocalAppointments,
  readLocalServices,
  writeLocalAppointments,
  writeLocalServices,
} from "../lib/browser-store";
import type { Appointment, Service } from "../lib/types";

function createStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
}

describe("browser-store", () => {
  it("persists appointments and services in browser storage", () => {
    const storage = createStorage();
    const appointment: Appointment = {
      id: "apt-1",
      barberId: "victor",
      serviceId: "corte",
      date: "2026-11-30",
      time: "10:00",
      clientName: "Cliente",
      clientPhone: "11999999999",
      clientEmail: "",
      notes: "",
      status: "pendente",
      createdAt: "2026-11-29T12:00:00.000Z",
    };
    const service: Service = {
      id: "corte",
      name: "Corte",
      description: "",
      durationMin: 30,
      price: 50,
      active: true,
    };

    writeLocalAppointments([appointment], storage);
    writeLocalServices([service], storage);

    expect(readLocalAppointments(storage)).toEqual([appointment]);
    expect(readLocalServices(storage)).toEqual([service]);
  });

  it("rejects malformed saved appointment data", () => {
    const storage = createStorage();
    storage.setItem("barbearia-studio:appointments", JSON.stringify([{ id: "broken" }]));

    expect(() => readLocalAppointments(storage)).toThrow(
      "Os dados salvos neste navegador têm um formato inválido.",
    );
  });
});
