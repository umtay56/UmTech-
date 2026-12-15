import { useState } from 'react';
import { Alert, Box, Button, Chip, Paper, Stack, TextField } from '@mui/material';
import PageTitle from '../components/PageTitle';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

export default function ProfilePage() {
  const { profile, updateMyProfile } = useAuth();
  const notify = useNotify();
  const [form, setForm] = useState({
    fullName: profile.fullName ?? '',
    phone: profile.phone ?? '',
    address: profile.address ?? '',
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await updateMyProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });
      notify('Profile saved.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 560 }}>
      <PageTitle title="Profile"
        action={<Chip label={profile.role === 'ADMIN' ? 'Admin' : 'Customer'} color="primary" />} />
      <Paper variant="outlined" sx={{ p: 3 }} component="form" onSubmit={submit}>
        <Stack spacing={2}>
          <TextField label="E-mail" value={profile.email} disabled helperText="Managed by your sign-in account." />
          <TextField label="Full name" required value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <TextField label="Phone" type="tel" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <TextField label="Delivery address" multiline minRows={3} value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {error && <Alert severity="error">{error}</Alert>}
          <Button type="submit" variant="contained" disabled={busy || form.fullName.trim().length < 3}
            sx={{ alignSelf: 'flex-start' }}>
            Save changes
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
