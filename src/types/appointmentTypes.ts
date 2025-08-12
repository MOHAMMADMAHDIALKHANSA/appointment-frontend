
export type Appointment = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  patientName: string;
  doctorName: string;
  done: boolean;
};
