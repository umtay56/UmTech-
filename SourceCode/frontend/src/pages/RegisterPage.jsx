import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import PageTitle from '../components/PageTitle';
import { firebaseErrorMessage, useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

/** New accounts are always customers; the admin account is seeded in the database. */
export default function RegisterPage() {
  const { register } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 3) next.fullName = 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Please enter a valid e-mail address.';
    if (form.password.length < 6) next.password = 'At least 6 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const user = await register({
        email: form.email.trim(),
        password: form.password,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });
      notify(`Welcome to UmTech, ${user.fullName.split(' ')[0]}!`);
      navigate(location.state?.from ?? '/', { replace: true });
    } catch (e) {
      setError(firebaseErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 520, mx: 'auto' }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 } }}>
        <PageTitle title="Create account" subtitle="Order parts and track your purchases" />
        <Box component="form" onSubmit={submit} noValidate>
          <Stack spacing={2}>
            <TextField label="Full name" autoComplete="name" required value={form.fullName}
              onChange={change('fullName')} error={Boolean(errors.fullName)} helperText={errors.fullName} />
            <TextField label="E-mail" type="email" autoComplete="email" required value={form.email}
              onChange={change('email')} error={Boolean(errors.email)} helperText={errors.email} />
            <TextField label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone}
              onChange={change('phone')} />
            <TextField label="Delivery address (optional)" autoComplete="street-address" multiline minRows={2}
              value={form.address} onChange={change('address')} helperText="Used to fill in the checkout form." />
            <TextField label="Password" type="password" autoComplete="new-password" required value={form.password}
              onChange={change('password')} error={Boolean(errors.password)}
              helperText={errors.password ?? 'At least 6 characters.'} />
            <TextField label="Confirm password" type="password" autoComplete="new-password" required
              value={form.confirm} onChange={change('confirm')} error={Boolean(errors.confirm)}
              helperText={errors.confirm} />
            {error && <Alert severity="error">{error}</Alert>}
            <Button type="submit" variant="contained" size="large" disabled={busy}>
              {busy ? 'Creating account...' : 'Create account'}
            </Button>
          </Stack>
        </Box>
        <Typography sx={{ mt: 3 }} color="text.secondary">
          Already have an account?{' '}
          <Link component={RouterLink} to="/login" state={location.state}>Sign in</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
