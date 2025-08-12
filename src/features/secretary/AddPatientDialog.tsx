
import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';
import AddPatientForm from './AddPatientForm';

type Props = {
  open: boolean;
  onClose: () => void;
  onPatientAdded?: () => void;
};

const AddPatientDialog: React.FC<Props> = ({ open, onClose, onPatientAdded }) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add New Patient</DialogTitle>
      <DialogContent>
        <AddPatientForm
          onPatientAdded={() => {
            if (onPatientAdded) onPatientAdded();
            onClose();
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddPatientDialog;
