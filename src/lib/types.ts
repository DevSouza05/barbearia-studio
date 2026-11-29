export type AppointmentStatus =
  | "pendente"
  | "confirmado"
  | "concluido"
  | "cancelado";

export type Barber = {
  id: string;
  name: string;
  nickname: string;
  title: string;
  bio: string;
  image: string;
  specialties: string[];
  workDays: number[];
  startHour: number;
  endHour: number;
  active: boolean;
 contactPhone?: string;
};

export type Service = {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  price: number;
  active: boolean;
};

export type Appointment = {
  id: string;
  barberId: string;
  serviceId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
};

export type DB = {
  barbers: Barber[];
  services: Service[];
  appointments: Appointment[];
};
