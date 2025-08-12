export type User = {
  id: string;
  fullName: string;
  email: string;
  role: 'Admin' | 'Secretary' | 'Doctor';
  specialty?: string; // only for doctors
};
