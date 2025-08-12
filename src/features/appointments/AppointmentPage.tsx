import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
} from "@mui/material";
import Grid from "@mui/material/Unstable_Grid2"; // ✅ FIXED GRID for MUI v7
import axios from "axios";
import dayjs from "dayjs";
import { useAuth } from "../../auth/useAuth";

interface Appointment {
  id: string;
  patientName: string;
  date: string;
  time: string;
  doctorName: string;
}

const AppointmentPage = () => {
  const auth = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await axios.get("/api/Appointment", {
          withCredentials: true,
        });
        setAppointments(response.data);
      } catch (err) {
        console.error("Failed to load appointments", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const role = auth?.user?.role;

  return (
    <Box sx={{ padding: 4 }}>
      <Typography variant="h4" gutterBottom>
        {role === "Doctor"
          ? "My Appointments"
          : role === "Secretary"
            ? "All Appointments"
            : "Appointment Overview"}
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : appointments.length === 0 ? (
        <Typography>No appointments available.</Typography>
      ) : (
        <Grid container spacing={2}>
          {appointments.map((appt) => (
            <Grid xs={12} md={6} lg={4} key={appt.id}>
              <Paper sx={{ padding: 2 }}>
                <Typography variant="h6">{appt.patientName}</Typography>
                <Typography variant="body2">
                  {dayjs(appt.date).format("MMM D, YYYY")} at {appt.time}
                </Typography>
                <Typography variant="body2">
                  Doctor: {appt.doctorName}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default AppointmentPage;
