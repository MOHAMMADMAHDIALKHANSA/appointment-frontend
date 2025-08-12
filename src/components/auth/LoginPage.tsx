// src/features/auth/LoginPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../auth/useAuth';
import { Button, Container, TextField, Typography, Box } from '@mui/material';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await api.post('/auth/login', { email, password });
      const { data } = await api.get('/auth/me');
      setUser(data);

      const role = data.role?.toLowerCase();
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'secretary') navigate('/secretary/dashboard');
      else if (role === 'doctor') navigate('/doctor/profile');
      else navigate('/login');
    } catch (err) {
      alert('Invalid credentials');
    }
  };

  return (
    <Container maxWidth="xs">
      <Typography variant="h4" gutterBottom>Login</Typography>
      <TextField label="Email" fullWidth margin="normal" onChange={e => setEmail(e.target.value)} />
      <TextField label="Password" type="password" fullWidth margin="normal" onChange={e => setPassword(e.target.value)} />
      <Box mt={2}>
        <Button variant="contained" color="primary" fullWidth onClick={handleSubmit}>Login</Button>
      </Box>
    </Container>
  );
}
