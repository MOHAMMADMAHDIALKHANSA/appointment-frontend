import { AppBar, Toolbar, Button, Box } from "@mui/material";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

const Layout = () => {
  const auth = useAuth();
  const navigate = useNavigate();

  const handleNavigate = (path: string) => () => navigate(path);

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          {auth?.user?.role === "Admin" && (
            <Button color="inherit" onClick={handleNavigate("/admin")}>
              Admin Dashboard
            </Button>
          )}
          {auth?.user?.role === "Secretary" && (
            <>
              <Button color="inherit" onClick={handleNavigate("/secretary")}>
                Secretary Dashboard
              </Button>
              <Button color="inherit" onClick={handleNavigate("/appointments")}>
                Manage Appointments
              </Button>
            </>
          )}
          {auth?.user?.role === "Doctor" && (
            <>
              <Button color="inherit" onClick={handleNavigate("/doctor")}>
                Doctor Profile
              </Button>
              <Button color="inherit" onClick={handleNavigate("/appointments")}>
                My Appointments
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Box p={3}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
