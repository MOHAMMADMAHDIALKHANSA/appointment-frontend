import { AppBar, Toolbar, Typography, Button, Stack } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import api from '../api/axios';

const Navbar = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    navigate('/login');
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Appointment System
        </Typography>
        <Stack direction="row" spacing={2}>
          {/* Admin Links */}
          {user?.role === 'Admin' && (
            <Button component={Link} to="/admin/users" color="inherit">
              Manage Users
            </Button>
          )}

          {/* Secretary Links */}
          {user?.role === 'Secretary' && (
            <>
              <Button component={Link} to="/secretary/dashboard" color="inherit">
                Dashboard
              </Button>
              <Button component={Link} to="/secretary/export" color="inherit">
                Export Appointments
              </Button>
            </>
          )}

          {/* Doctor Links */}
          {user?.role === 'Doctor' && (
            <>
              <Button component={Link} to="/appointments" color="inherit">
                My Appointments
              </Button>
              <Button component={Link} to="/doctor/profile" color="inherit">
                Profile
              </Button>
            </>
          )}

          {/* Logout */}
          {user && (
            <Button color="inherit" onClick={logout}>
              Logout
            </Button>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
