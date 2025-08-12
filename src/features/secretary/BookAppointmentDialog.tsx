// src/features/secretary/BookAppointmentDialog.tsx
import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Stack, Alert
} from '@mui/material';
import axios from '../../api/axios';

interface Props {
  open: boolean;
  onClose: () => void;
  editingData?: {
    id: string;
    doctorId: string;
    patientId: string;
    date: string;         // ✅ matches backend naming
    startTime: string;
    endTime: string;
    notes?: string;
  };
  onDelete?: () => void;
}

const BookAppointmentDialog: React.FC<Props> = ({ open, onClose, editingData, onDelete }) => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);

  const [doctorId, setDoctorId] = useState('');
  const [patientId, setPatientId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const resetForm = () => {
    setDoctorId('');
    setPatientId('');
    setDate('');
    setStartTime('');
    setEndTime('');
    setNotes('');
    setError('');
  };

  const fetchInitialData = async () => {
    try {
      const [docRes, patRes, apptRes] = await Promise.all([
        axios.get('/doctors'),
        axios.get('/patients'),
        axios.get('/appointment'),
      ]);
      setDoctors(docRes.data);
      setPatients(patRes.data);
      setAppointments(apptRes.data.data);
    } catch (err) {
      console.error('Failed to load dropdown data:', err);
    }
  };

  useEffect(() => {
    if (open) {
      fetchInitialData();
      if (editingData) {
        setDoctorId(editingData.doctorId);
        setPatientId(editingData.patientId);
        setDate(editingData.date);
        setStartTime(editingData.startTime);
        setEndTime(editingData.endTime);
        setNotes(editingData.notes || '');
      } else {
        resetForm();
      }
    }
  }, [open]);

  const handleSubmit = async () => {
    setError('');
    const selectedStart = new Date(`${date}T${startTime}`);
    const selectedEnd = new Date(`${date}T${endTime}`);
    const now = new Date();

    if (selectedStart < now) {
      setError('Cannot book an appointment in the past.');
      return;
    }

    if (selectedEnd <= selectedStart) {
      setError('End time must be after start time.');
      return;
    }

    const sameDayAppointments = appointments.filter(
      (a) => a.doctorId === doctorId && a.date === date && (!editingData || a.id !== editingData.id)
    );

    const hasOverlap = sameDayAppointments.some((a) => {
      const apptStart = new Date(`${a.date}T${a.startTime}`);
      const apptEnd = new Date(`${a.date}T${a.endTime}`);
      return selectedStart < apptEnd && selectedEnd > apptStart;
    });

    if (hasOverlap) {
      setError('This time slot overlaps with an existing appointment for this doctor.');
      return;
    }

    try {
      if (editingData) {
        await axios.put(`/appointment/${editingData.id}`, {
          id: editingData.id, // ✅ required by handler
          doctorId,
          patientId,
          date,
          startTime,
          endTime,
          notes,
        });
      } else {
        await axios.post('/appointment', {
          doctorId,
          patientId,
          appointmentDate: date, // ✅ backend expects 'appointmentDate' for creation
          startTime,
          endTime,
          notes,
        });
      }

      onClose(); // ✅ refreshes calendar
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to save appointment.';
      setError(msg);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>{editingData ? 'Edit Appointment' : 'Book Appointment'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField select label="Doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} fullWidth required>
            {doctors.map((doc) => (
              <MenuItem key={doc.id} value={doc.id}>Dr. {doc.fullName}</MenuItem>
            ))}
          </TextField>

          <TextField select label="Patient" value={patientId} onChange={(e) => setPatientId(e.target.value)} fullWidth required>
            {patients.map((pat) => (
              <MenuItem key={pat.id} value={pat.id}>{pat.fullName}</MenuItem>
            ))}
          </TextField>

          <TextField type="date" label="Appointment Date" value={date} onChange={(e) => setDate(e.target.value)} fullWidth required InputLabelProps={{ shrink: true }} />

          <Stack direction="row" spacing={2}>
            <TextField type="time" label="Start Time" value={startTime} onChange={(e) => setStartTime(e.target.value)} fullWidth required InputLabelProps={{ shrink: true }} inputProps={{ step: 300 }} />
            <TextField type="time" label="End Time" value={endTime} onChange={(e) => setEndTime(e.target.value)} fullWidth required InputLabelProps={{ shrink: true }} inputProps={{ step: 300 }} />
          </Stack>

          <TextField label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} fullWidth multiline rows={3} />
        </Stack>
      </DialogContent>
      <DialogActions>
        {editingData && onDelete && (
          <Button color="error" onClick={onDelete}>Delete</Button>
        )}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          {editingData ? 'Update' : 'Book'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BookAppointmentDialog;
