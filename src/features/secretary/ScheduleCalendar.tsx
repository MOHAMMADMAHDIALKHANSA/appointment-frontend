// src/features/secretary/ScheduleCalendar.tsx
import React, { useEffect, useState } from 'react';
import {
  Calendar,
  momentLocalizer,
  Views,
  View,
} from 'react-big-calendar';
import moment from 'moment';
import axios from '../../api/axios';
import {
  Box,
  CircularProgress,
  MenuItem,
  TextField,
  Stack,
} from '@mui/material';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

type AppointmentEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  doctorId: string;
};

type Doctor = {
  id: string;
  fullName: string;
};

type Props = {
  refresh?: boolean;
  onEventSelect: (id: string) => void;
};

const doctorColors: Record<string, string> = {};
const colorPalette = ['#1976d2', '#388e3c', '#f57c00', '#7b1fa2', '#d32f2f'];

const ScheduleCalendar: React.FC<Props> = ({ refresh, onEventSelect }) => {
  const [appointments, setAppointments] = useState<AppointmentEvent[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<AppointmentEvent[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState('all');
  const [loading, setLoading] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState<View>('week');

  const assignDoctorColor = (doctorId: string): string => {
    if (!doctorColors[doctorId]) {
      doctorColors[doctorId] =
        colorPalette[Object.keys(doctorColors).length % colorPalette.length];
    }
    return doctorColors[doctorId];
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/appointment');
      const formatted: AppointmentEvent[] = res.data.data.map((appt: any): AppointmentEvent => ({
        id: appt.id,
        title: `${appt.patientFullName} with Dr. ${appt.doctorFullName}`,
        start: moment(`${appt.appointmentDate}T${appt.startTime}`).toDate(),
        end: moment(`${appt.appointmentDate}T${appt.endTime}`).toDate(),
        doctorId: appt.doctorId,
      }));
      setAppointments(formatted);
      setFilteredAppointments(
        selectedDoctor === 'all'
          ? formatted
          : formatted.filter((a: AppointmentEvent) => a.doctorId === selectedDoctor)
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    const res = await axios.get('/doctors');
    setDoctors(res.data);
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);

  const handleDoctorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSelectedDoctor(value);
    setFilteredAppointments(
      value === 'all'
        ? appointments
        : appointments.filter((a: AppointmentEvent) => a.doctorId === value)
    );
  };

  const eventStyleGetter = (event: AppointmentEvent) => ({
    style: {
      backgroundColor: assignDoctorColor(event.doctorId),
      color: 'white',
      borderRadius: '4px',
    },
  });

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ height: 600 }}>
      <Stack direction="row" spacing={2} mb={2}>
        <TextField select label="Doctor" value={selectedDoctor} onChange={handleDoctorChange}>
          <MenuItem value="all">All Doctors</MenuItem>
          {doctors.map((d: Doctor) => (
            <MenuItem key={d.id} value={d.id}>
              {d.fullName}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Calendar
        localizer={localizer}
        events={filteredAppointments}
        startAccessor="start"
        endAccessor="end"
        date={currentDate}
        onNavigate={(date) => setCurrentDate(date)}
        view={currentView}
        onView={(view) => setCurrentView(view)}
        views={['month', 'week', 'day', 'agenda']}
        style={{ height: '100%' }}
        eventPropGetter={eventStyleGetter}
        selectable
        onSelectEvent={(event: any) => onEventSelect(event.id)}
      />
    </Box>
  );
};

export default ScheduleCalendar;
