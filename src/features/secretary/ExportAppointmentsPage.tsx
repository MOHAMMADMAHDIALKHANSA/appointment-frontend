// src/features/secretary/ExportAppointmentsPage.tsx
import React, { useState, useEffect } from 'react';
import {
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Stack,
  useMediaQuery,
  useTheme,
  Box,
} from '@mui/material';
import axios from '../../api/axios';

const ExportAppointmentsPage: React.FC = () => {
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const fetchDoctors = async () => {
      const response = await axios.get('/doctors');
      setDoctors(response.data);
    };
    fetchDoctors();
  }, []);

  const handleExport = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/appointment/export', {
        params: { doctorId, date },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Appointments_${doctorId}_${date}.xlsx`);
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      console.error('Export failed', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack
      direction={isMobile ? 'column' : 'row'}
      spacing={2}
      alignItems={isMobile ? 'stretch' : 'flex-end'}
      sx={{ maxWidth: 800 }}
    >
      <TextField
        select
        label="Doctor"
        value={doctorId}
        onChange={(e) => setDoctorId(e.target.value)}
        fullWidth
      >
        {doctors.map((doc) => (
          <MenuItem key={doc.id} value={doc.id}>
            Dr. {doc.fullName}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        InputLabelProps={{ shrink: true }}
        fullWidth
      />

      <Box sx={{ width: isMobile ? '100%' : 'auto' }}>
        <Button
          variant="contained"
          onClick={handleExport}
          disabled={loading || !doctorId || !date}
          fullWidth={isMobile}
          sx={{ height: 56, minWidth: 120 }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Export'}
        </Button>
      </Box>
    </Stack>
  );
};

export default ExportAppointmentsPage;
