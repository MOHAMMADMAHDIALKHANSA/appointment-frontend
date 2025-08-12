import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  SelectChangeEvent
} from '@mui/material';
import AddUserDialog from './AddUserDialog';
import EditUserDialog from './EditUserDialog';
import api from '../../api/axios';
import { User } from '../../types/userTypes';

const AdminPanel = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredRole, setFilteredRole] = useState<string>('All');
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const fetchUsers = async () => {
    const res = await api.get<User[]>('/admin/users');
    setUsers(res.data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/admin/${id}`);
        fetchUsers();
      } catch (error) {
        alert('Failed to delete user');
      }
    }
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setEditOpen(true);
  };

  const handleRoleFilterChange = (event: SelectChangeEvent<string>) => {
    setFilteredRole(event.target.value);
  };

  const filteredUsers = filteredRole === 'All'
    ? users
    : users.filter(u => u.role === filteredRole);

  return (
    <Box p={4}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Manage Users</Typography>
        <Button variant="contained" onClick={() => setAddOpen(true)}>Add User</Button>
      </Stack>

      <FormControl sx={{ mb: 2, minWidth: 200 }}>
        <InputLabel>Filter by Role</InputLabel>
        <Select value={filteredRole} label="Filter by Role" onChange={handleRoleFilterChange}>
          <MenuItem value="All">All</MenuItem>
          <MenuItem value="Admin">Admin</MenuItem>
          <MenuItem value="Doctor">Doctor</MenuItem>
          <MenuItem value="Secretary">Secretary</MenuItem>
        </Select>
      </FormControl>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Full Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Specialty</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers.map(user => (
              <TableRow key={user.id}>
                <TableCell>{user.fullName}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell>{user.specialty ?? '-'}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button variant="outlined" onClick={() => handleEdit(user)}>Edit</Button>
                    <Button variant="contained" color="error" onClick={() => handleDelete(user.id)}>Delete</Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <AddUserDialog open={addOpen} onClose={() => setAddOpen(false)} onUserAdded={fetchUsers} />
      {selectedUser && (
        <EditUserDialog
          user={selectedUser}
          open={editOpen}
          onClose={() => {
            setEditOpen(false);
            setSelectedUser(null);
          }}
          onUserUpdated={fetchUsers}
        />
      )}
    </Box>
  );
};

export default AdminPanel;
