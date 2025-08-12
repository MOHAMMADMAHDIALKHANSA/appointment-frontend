import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  Paper
} from '@mui/material';
import api from '../../api/axios';

type DoctorProfile = {
  id: string;
  fullName: string;
  email: string;
  specialty: string;
};

const DoctorProfile = () => {
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<DoctorProfile | null>(null);

  const fetchProfile = async () => {
    const res = await api.get<DoctorProfile>('/doctor/profile');
    setProfile(res.data);
    setForm(res.data);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!form) return;
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleUpdate = async () => {
    try {
      await api.put('/doctor/profile', form);
      setEditing(false);
      fetchProfile();
    } catch {
      alert('Update failed');
    }
  };

  if (!profile || !form) return <Typography>Loading...</Typography>;

  return (
    <Box p={4}>
      <Typography variant="h4" gutterBottom>My Profile</Typography>

      <Paper sx={{ p: 3, mt: 2 }}>
        <Stack spacing={2}>
          <TextField
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            fullWidth
            disabled={!editing}
          />
          <TextField
            label="Email"
            name="email"
            value={form.email}
            onChange={handleChange}
            fullWidth
            disabled
          />
          <TextField
            label="Specialty"
            name="specialty"
            value={form.specialty}
            onChange={handleChange}
            fullWidth
            disabled={!editing}
          />
          {editing ? (
            <Stack direction="row" spacing={2}>
              <Button variant="contained" onClick={handleUpdate}>Save</Button>
              <Button onClick={() => {
                setEditing(false);
                setForm(profile);
              }}>
                Cancel
              </Button>
            </Stack>
          ) : (
            <Button variant="contained" onClick={() => setEditing(true)}>Edit</Button>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};

export default DoctorProfile;
