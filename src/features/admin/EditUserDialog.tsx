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
  user: User;
  onUserUpdated: () => Promise<void>;
};

const EditUserDialog: React.FC<Props> = ({ open, onClose, user, onUserUpdated }) => {
  const [form, setForm] = useState<User>(user);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    try {
      const payload = { ...form };
      if (form.role !== 'Doctor') {
        delete payload.specialty;
      }
      await fetch('/api/admin/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      await onUserUpdated();
      onClose();
    } catch {
      alert('Failed to update user');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>Edit User</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField name="fullName" label="Full Name" fullWidth value={form.fullName} onChange={handleChange} />
          <TextField name="email" label="Email" fullWidth value={form.email} onChange={handleChange} />
          <TextField name="role" label="Role" select fullWidth value={form.role} onChange={handleChange}>
            <MenuItem value="Admin">Admin</MenuItem>
            <MenuItem value="Secretary">Secretary</MenuItem>
            <MenuItem value="Doctor">Doctor</MenuItem>
          </TextField>
          {form.role === 'Doctor' && (
            <TextField name="specialty" label="Specialty" fullWidth value={form.specialty || ''} onChange={handleChange} />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleUpdate}>Update</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditUserDialog;
