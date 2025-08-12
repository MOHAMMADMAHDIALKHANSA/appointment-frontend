import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Stack,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';

import ScheduleCalendar from './ScheduleCalendar';
import BookAppointmentDialog from './BookAppointmentDialog';
import ExportAppointmentsPage from './ExportAppointmentsPage';
import AddPatientForm from './AddPatientForm';
import EditAppointmentDialog from './EditAppointmentDialog';

const SecretaryDashboard: React.FC = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [refreshCalendar, setRefreshCalendar] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<string | null>(null);

  const handleRefresh = () => {
    setRefreshCalendar(prev => !prev);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Secretary Dashboard
      </Typography>

      <Stack direction="row" spacing={2} mb={2}>
        <Button variant="contained" onClick={() => setBookingOpen(true)}>
          Book Appointment
        </Button>
        <Button variant="outlined" onClick={() => setAddPatientOpen(true)}>
          Add New Patient
        </Button>
        <Button variant="outlined" onClick={() => setExportDialogOpen(true)}>
          Export Appointments
        </Button>
      </Stack>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Appointments Calendar
        </Typography>
        <ScheduleCalendar refresh={refreshCalendar} onEventSelect={setEditingAppointment} />
      </Paper>

      <BookAppointmentDialog open={bookingOpen} onClose={() => {
        setBookingOpen(false);
        handleRefresh();
      }} />

      <Dialog open={addPatientOpen} onClose={() => setAddPatientOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Patient</DialogTitle>
        <DialogContent>
          <AddPatientForm onPatientAdded={() => setAddPatientOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Export Doctor Appointments</DialogTitle>
        <DialogContent>
          <ExportAppointmentsPage />
        </DialogContent>
      </Dialog>

      {editingAppointment && (
        <EditAppointmentDialog
          appointmentId={editingAppointment}
          open={true}
          onClose={() => setEditingAppointment(null)}
          onRefresh={handleRefresh}
        />
      )}
    </Container>
  );
};

export default SecretaryDashboard;
