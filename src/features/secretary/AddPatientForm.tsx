import { useState } from 'react';
import { Button, TextField, Box, MenuItem } from '@mui/material';
import api from '../../api/axios';

export default function AddPatientForm({ onPatientAdded }: { onPatientAdded?: () => void }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    gender: '',
    illnesses: '',
    bloodType: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      await api.post('/patients', form);
      alert('Patient added!');
      if (onPatientAdded) onPatientAdded();
      setForm({
        fullName: '',
        email: '',
        phoneNumber: '',
        gender: '',
        illnesses: '',
        bloodType: '',
      });
    } catch {
      alert('Failed to add patient');
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <TextField
        label="Full Name"
        name="fullName"
        value={form.fullName}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="Email"
        name="email"
        value={form.email}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="Phone Number"
        name="phoneNumber"
        value={form.phoneNumber}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        select
        label="Gender"
        name="gender"
        value={form.gender}
        onChange={handleChange}
        fullWidth
      >
        <MenuItem value="">Select</MenuItem>
        <MenuItem value="Male">Male</MenuItem>
        <MenuItem value="Female">Female</MenuItem>
      </TextField>
      <TextField
        label="Illnesses"
        name="illnesses"
        value={form.illnesses}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        select
        label="Blood Type"
        name="bloodType"
        value={form.bloodType}
        onChange={handleChange}
        fullWidth
      >
        <MenuItem value="">Select</MenuItem>
        <MenuItem value="A+">A+</MenuItem>
        <MenuItem value="A-">A-</MenuItem>
        <MenuItem value="B+">B+</MenuItem>
        <MenuItem value="B-">B-</MenuItem>
        <MenuItem value="AB+">AB+</MenuItem>
        <MenuItem value="AB-">AB-</MenuItem>
        <MenuItem value="O+">O+</MenuItem>
        <MenuItem value="O-">O-</MenuItem>
      </TextField>
      <Button variant="contained" onClick={handleSubmit}>Add Patient</Button>
    </Box>
  );
}
