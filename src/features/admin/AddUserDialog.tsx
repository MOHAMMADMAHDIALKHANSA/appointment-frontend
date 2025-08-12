import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
} from '@mui/material';
import { User } from '../../types/userTypes';

type Props = {
  open: boolean;
  onClose: () => void;
  onUserAdded: () => void;
};

type FormData = Omit<User, 'id'> & { password: string };

const AddUserDialog: React.FC<Props> = ({ open, onClose, onUserAdded }) => {
  const [form, setForm] = useState<FormData>({
    fullName: '',
    email: '',
    role: 'Secretary',
    specialty: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const payload = { ...form };
      if (form.role !== 'Doctor') {
        delete payload.specialty;
      }
      await fetch('/api/admin/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      onUserAdded();
      onClose();
    } catch {
      alert('Failed to add user');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>Add New User</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField name="fullName" label="Full Name" fullWidth value={form.fullName} onChange={handleChange} />
          <TextField name="email" label="Email" fullWidth value={form.email} onChange={handleChange} />
          <TextField name="password" label="Password" type="password" fullWidth value={form.password} onChange={handleChange} />
          <TextField name="role" label="Role" select fullWidth value={form.role} onChange={handleChange}>
            <MenuItem value="Admin">Admin</MenuItem>
            <MenuItem value="Secretary">Secretary</MenuItem>
            <MenuItem value="Doctor">Doctor</MenuItem>
          </TextField>
          {form.role === 'Doctor' && (
            <TextField name="specialty" label="Specialty" fullWidth value={form.specialty} onChange={handleChange} />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>Add</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddUserDialog;
