import React, { useEffect, useMemo, useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, MenuItem, Stack, Alert, CircularProgress,
    Checkbox, FormControlLabel
} from '@mui/material';
import axios from '../../api/axios';

interface Props {
    open: boolean;
    appointmentId: string;
    onClose: () => void;
    onRefresh: () => void;
}

type Doctor = { id: string; fullName: string; specialty?: string };
type Patient = { id: string; fullName: string; email?: string };
type Appointment = {
    id: string;
    doctorId: string;
    patientId: string;
    date?: string;               // yyyy-MM-dd preferred
    appointmentDate?: string;    // alt property
    startTime: string;           // HH:mm / HH:mm:ss / H:mm / HH:mm:ss.fffffff
    endTime: string;             // same as above
    notes?: string;
    done?: boolean;
};

/* ---------------- helpers ---------------- */
const unwrap = (res: any) => (res?.data?.data ?? res?.data ?? res);

/** Accept yyyy-MM-dd, yyyy-MM-ddTHH:mm[:ss], or MM/dd/yyyy and return yyyy-MM-dd */
const toInputDate = (v?: string) => {
    if (!v) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    const iso = v.match(/^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(:\d{2})?$/);
    if (iso) return iso[1];
    const us = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (us) {
        const mm = us[1].padStart(2, '0');
        const dd = us[2].padStart(2, '0');
        return `${us[3]}-${mm}-${dd}`;
    }
    return '';
};

/** Accept H:mm / HH:mm / HH:mm:ss / HH:mm:ss.fffffff and return HH:mm */
const toInputTime = (v?: string) => {
    if (!v) return '';
    const trimmed = v.split('.')[0]; // drop fractional seconds
    const m = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (!m) return '';
    const hh = m[1].padStart(2, '0');
    const mm = m[2];
    return `${hh}:${mm}`;
};

/* ---------------- component ---------------- */
const EditAppointmentDialog: React.FC<Props> = ({ open, appointmentId, onClose, onRefresh }) => {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [patients, setPatients] = useState<Patient[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);

    const [doctorId, setDoctorId] = useState('');
    const [patientId, setPatientId] = useState('');
    const [date, setDate] = useState('');       // yyyy-MM-dd
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [notes, setNotes] = useState('');
    const [done, setDone] = useState(false);

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const resetForm = () => {
        setDoctorId(''); setPatientId(''); setDate('');
        setStartTime(''); setEndTime(''); setNotes('');
        setDone(false); setError('');
    };

    const fetchInitialData = async () => {
        setLoading(true);
        setError('');
        try {
            // NOTE: Your axios baseURL already includes /api, so we call without /api here
            const [docRes, patRes, listRes, oneRes] = await Promise.all([
                axios.get('/Doctors'),
                axios.get('/Patients'),
                axios.get('/Appointment'),
                axios.get(`/Appointment/${appointmentId}`),
            ]);

            setDoctors(unwrap(docRes) ?? []);
            setPatients(unwrap(patRes) ?? []);
            setAppointments(unwrap(listRes) ?? []);

            const current: Appointment = unwrap(oneRes);

            setDoctorId(current?.doctorId ?? '');
            setPatientId(current?.patientId ?? '');

            const d = current?.date ?? current?.appointmentDate ?? (current as any)?.appointment?.date ?? '';
            setDate(toInputDate(d));
            setStartTime(toInputTime(current?.startTime));
            setEndTime(toInputTime(current?.endTime));
            setNotes(current?.notes ?? '');
            setDone(Boolean(current?.done));
        } catch (e: any) {
            setError(
                e?.response?.data?.message ||
                e?.message ||
                'Failed to load appointment data.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open && appointmentId) fetchInitialData();
        else resetForm();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, appointmentId]);

    const canSubmit = useMemo(() => {
        return (
            doctorId &&
            patientId &&
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            /^\d{2}:\d{2}$/.test(startTime) &&
            /^\d{2}:\d{2}$/.test(endTime)
        );
    }, [doctorId, patientId, date, startTime, endTime]);

    const handleUpdate = async () => {
        setError('');
        if (!canSubmit) { setError('Please fill all required fields.'); return; }

        const s = new Date(`${date}T${startTime}`);
        const e = new Date(`${date}T${endTime}`);
        if (e <= s) { setError('End time must be after start time.'); return; }
        if (s < new Date()) { setError('Cannot update to a past time.'); return; }

        const overlap = (appointments || [])
            .filter(a => a.id !== appointmentId && a.doctorId === doctorId)
            .filter(a => (a.date ?? a.appointmentDate) === date)
            .some(a => {
                const aS = new Date(`${(a.date ?? a.appointmentDate)}T${toInputTime(a.startTime)}`);
                const aE = new Date(`${(a.date ?? a.appointmentDate)}T${toInputTime(a.endTime)}`);
                return s < aE && e > aS;
            });
        if (overlap) { setError('This time slot overlaps with another appointment.'); return; }

        setSaving(true);
        try {
            const payload = {
                id: appointmentId,
                doctorId,
                patientId,
                date,        // DateOnly "yyyy-MM-dd"
                startTime,   // "HH:mm"
                endTime,     // "HH:mm"
                notes,
                done,
            };

            await axios.put(`/Appointment/${appointmentId}`, payload);
            onRefresh();
            onClose();
        } catch (err: any) {
            setError(
                err?.response?.data?.message ||
                err?.response?.data?.title ||
                err?.message ||
                'Update failed.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        setError('');
        try {
            await axios.delete(`/Appointment/${appointmentId}`);
            onRefresh();
            onClose();
        } catch (err: any) {
            setError(err?.response?.data?.message || err?.message || 'Delete failed.');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Edit Appointment</DialogTitle>
            <DialogContent>
                {loading ? (
                    <Stack alignItems="center" py={4}><CircularProgress /></Stack>
                ) : (
                    <Stack spacing={2} mt={1}>
                        {error && <Alert severity="error">{error}</Alert>}

                        <TextField
                            select label="Doctor *" value={doctorId}
                            onChange={(e) => setDoctorId(e.target.value)} fullWidth required
                        >
                            {doctors.map((d) => (
                                <MenuItem key={d.id} value={d.id}>
                                    {d.fullName}{d.specialty ? ` — ${d.specialty}` : ''}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select label="Patient *" value={patientId}
                            onChange={(e) => setPatientId(e.target.value)} fullWidth required
                        >
                            {patients.map((p) => (
                                <MenuItem key={p.id} value={p.id}>{p.fullName}</MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            type="date" label="Date *" value={date}
                            onChange={(e) => setDate(e.target.value)}
                            fullWidth required InputLabelProps={{ shrink: true }}
                        />

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <TextField
                                type="time" label="Start Time *" value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                fullWidth required inputProps={{ step: 300 }}
                                InputLabelProps={{ shrink: true }}
                            />
                            <TextField
                                type="time" label="End Time *" value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                fullWidth required inputProps={{ step: 300 }}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Stack>

                        <TextField
                            label="Notes" value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            fullWidth multiline rows={3}
                        />

                        <FormControlLabel
                            control={<Checkbox checked={done} onChange={(e) => setDone(e.target.checked)} />}
                            label="Mark as Done"
                        />
                    </Stack>
                )}
            </DialogContent>
            <DialogActions>
                <Button color="error" onClick={handleDelete} disabled={deleting || saving}>
                    {deleting ? 'DELETING…' : 'DELETE'}
                </Button>
                <Button onClick={onClose} disabled={deleting || saving}>Cancel</Button>
                <Button variant="contained" onClick={handleUpdate} disabled={loading || saving || !canSubmit}>
                    {saving ? 'UPDATING…' : 'Update'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditAppointmentDialog;
