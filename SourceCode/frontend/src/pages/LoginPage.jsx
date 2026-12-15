import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import PageTitle from '../components/PageTitle';
import { firebaseErrorMessage, useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

export default function LoginPage() {
  const { login, resetPassword } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      notify(`Welcome back, ${user.fullName.split(' ')[0]}!`);
      // back to the page that asked for login; admins go to their panel by default
      navigate(location.state?.from ?? (user.role === 'ADMIN' ? '/admin' : '/'), { replace: true });
    } catch (e) {
      setError(firebaseErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!email.trim()) {
      setError('Enter your e-mail address first, then click "Forgot password?".');
      return;
    }
    try {
      await resetPassword(email.trim());
      notify('Password reset e-mail sent. Check your inbox.', 'info');
    } catch (e) {
      setError(firebaseErrorMessage(e));
    }
  };

  return (
    <Box sx={{ maxWidth: 440, mx: 'auto' }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 } }}>
        <PageTitle title="Sign in" subtitle="Welcome back to UmTech" />
        <Box component="form" onSubmit={submit} noValidate>
          <Stack spacing={2}>
            <TextField label="E-mail" type="email" autoComplete="email" required autoFocus
              value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField label="Password" type="password" autoComplete="current-password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <Alert severity="error">{error}</Alert>}
            <Button type="submit" variant="contained" size="large" disabled={busy || !email || !password}>
              {busy ? 'Signing in...' : 'Sign in'}
            </Button>
            <Link component="button" type="button" onClick={forgot} sx={{ alignSelf: 'flex-start' }}>
              Forgot password?
            </Link>
          </Stack>
        </Box>
        <Typography sx={{ mt: 3 }} color="text.secondary">
          New to UmTech?{' '}
          <Link component={RouterLink} to="/register" state={location.state}>Create an account</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
