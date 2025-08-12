import React from 'react';
import Navbar from '../components/Navbar';
import { Box, Container } from '@mui/material';

const MainLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Navbar />
    <Container sx={{ mt: 4 }}>{children}</Container>
  </>
);

export default MainLayout;
