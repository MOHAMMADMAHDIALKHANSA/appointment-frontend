// src/features/auth/RegisterPage.tsx
import { useState } from 'react';
import { Button, Container, MenuItem, TextField, Typography } from '@mui/material';
import api from '../../api/axios';

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'Secretary' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      await api.post('/auth/register', form);
      alert('User registered!');
    } catch (err) {
      alert('Registration failed');
    }
  };

  return (
    <Container maxWidth="xs">
      <Typography variant="h4" gutterBottom>Register</Typography>
      <TextField label="Full Name" name="fullName" fullWidth margin="normal" onChange={handleChange} />
      <TextField label="Email" name="email" fullWidth margin="normal" onChange={handleChange} />
      <TextField label="Password" name="password" type="password" fullWidth margin="normal" onChange={handleChange} />
      <TextField
        select
        label="Role"
        name="role"
        fullWidth
        margin="normal"
        value={form.role}
        onChange={handleChange}
      >
        <MenuItem value="Admin">Admin</MenuItem>
        <MenuItem value="Secretary">Secretary</MenuItem>
        <MenuItem value="Doctor">Doctor</MenuItem>
      </TextField>
      <Button variant="contained" color="primary" fullWidth onClick={handleSubmit}>Register</Button>
    </Container>
  );
}
