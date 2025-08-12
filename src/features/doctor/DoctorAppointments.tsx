import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Divider,
  Tabs,
  Tab
} from '@mui/material';
import api from '../../api/axios';

type Appointment = {
  id: string;
  doctorId: string;
  patientId: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  notes: string;
  doctorFullName: string;
  patientFullName: string;
};

const DoctorAppointments: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [tab, setTab] = useState(0); // 0 = upcoming, 1 = past

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointment/my');
      console.log("Doctor appointments loaded:", res.data); // ✅ Inspect response

      if (res.data?.isSuccess && Array.isArray(res.data.data)) {
        setAppointments(res.data.data);
      } else {
        console.warn("Unexpected data format:", res.data);
      }
    } catch (error) {
      console.error('Failed to load doctor appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const groupByDate = (apps: Appointment[]) => {
    const grouped: Record<string, Appointment[]> = {};
    apps.forEach((a) => {
      if (!grouped[a.appointmentDate]) {
        grouped[a.appointmentDate] = [];
      }
      grouped[a.appointmentDate].push(a);
    });
    return grouped;
  };

  const isPast = (a: Appointment) => {
    return new Date(`${a.appointmentDate}T${a.endTime}`) < new Date();
  };

  const renderGrouped = (grouped: Record<string, Appointment[]>) => {
    return Object.entries(grouped).map(([date, appts]) => (
      <Paper key={date} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6">{new Date(date).toDateString()}</Typography>
        <Divider sx={{ my: 1 }} />
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Notes</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {appts.map((a) => (
              <TableRow key={a.id}>
                <TableCell>{a.startTime} – {a.endTime}</TableCell>
                <TableCell>{a.patientFullName}</TableCell>
                <TableCell>{a.notes}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    ));
  };

  const filteredAppointments = appointments.filter(tab === 0 ? (a) => !isPast(a) : isPast);
  const grouped = groupByDate(filteredAppointments);

  return (
    <Box p={4}>
      <Typography variant="h4" gutterBottom>
        My Appointments
      </Typography>

      <Tabs value={tab} onChange={(_, newVal) => setTab(newVal)} sx={{ mb: 3 }}>
        <Tab label="Upcoming" />
        <Tab label="Past" />
      </Tabs>

      {loading ? (
        <Typography>Loading...</Typography>
      ) : Object.keys(grouped).length === 0 ? (
        <Typography>{tab === 0 ? 'No upcoming appointments.' : 'No past appointments.'}</Typography>
      ) : (
        renderGrouped(grouped)
      )}
    </Box>
  );
};

export default DoctorAppointments;
