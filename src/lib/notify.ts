import { readDB } from "./store";

type CreatedAppointment = {
  id: string;
  barberId: string;
  serviceId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
};

async function sendWhatsAppRaw(phoneNumber: string, message: string) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneNumberId || !token) {
    throw new Error("WhatsApp config missing (WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN)");
  }

  const url = `https://graph.facebook.com/v17.0/${phoneNumberId}/messages`;
  const body = {
    messaging_product: "whatsapp",
    to: phoneNumber,
    type: "text",
    text: { body: message },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WhatsApp API error: ${res.status} ${text}`);
  }
  return res.json();
}

export async function sendWhatsAppNotificationToBarber(created: CreatedAppointment) {
  const db = await readDB();
  const barber = db.barbers.find((b: any) => b.id === created.barberId);
  const service = db.services.find((s: any) => s.id === created.serviceId);

  const barberPhone = barber?.contactPhone || process.env.DEFAULT_BARBER_WHATSAPP_NUMBER;
  if (!barberPhone) {
    // nothing to send
    throw new Error("No barber phone configured (barber.contactPhone or DEFAULT_BARBER_WHATSAPP_NUMBER)");
  }

  const serviceName = service?.name || created.serviceId;
  const barberName = barber?.name || created.barberId;

  const message = `Novo agendamento!\nCliente: ${created.clientName}\nServiço: ${serviceName}\nBarbeiro: ${barberName}\nData: ${created.date} às ${created.time}\nContato: ${created.clientPhone}`;

  // normalize phone number: WhatsApp Cloud API expects full international number without + or spaces
  const normalized = barberPhone.replace(/[^\d]/g, "");

  return sendWhatsAppRaw(normalized, message);
}

export default sendWhatsAppNotificationToBarber;
