import { useState } from 'react';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Checkbox, Divider, FormControlLabel, Paper, Stack, TextField, Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PageTitle from '../components/PageTitle';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';
import { formatPrice } from '../utils/format';

/**
 * Checkout. Payment is simulated: no card details are asked for or sent.
 * Only product ids, quantities and the address go to the backend, which checks stock
 * and calculates the total from database prices.
 */
export default function CheckoutPage() {
  const { profile, updateMyProfile } = useAuth();
  const { items, total, clear } = useCart();
  const notify = useNotify();
  const navigate = useNavigate();
  const [address, setAddress] = useState(profile.address ?? '');
  const [saveAddress, setSaveAddress] = useState(!profile.address);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (items.length === 0 && !busy) return <Navigate to="/cart" replace />;

  const placeOrder = async () => {
    setError(null);
    setBusy(true);
    try {
      const order = await api.post('/api/orders', {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: address.trim(),
      });
      if (saveAddress && address.trim() !== profile.address) {
        await updateMyProfile({ address: address.trim() }).catch(() => {});
      }
      clear();
      notify('Payment successful. Thank you for your order!');
      navigate(`/orders/success/${order.id}`, { replace: true });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <>
      <PageTitle title="Checkout" />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' }, alignItems: 'start' }}>
        <Stack spacing={3}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" component="h2" gutterBottom>1. Delivery</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>{profile.fullName} · {profile.email}</Typography>
            <TextField
              fullWidth
              required
              multiline
              minRows={3}
              label="Delivery address"
              placeholder="Street, building no, district, city"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 500 } }}
              error={address.length > 0 && address.trim().length < 10}
              helperText={address.length > 0 && address.trim().length < 10 ? 'Please enter the full address.' : ' '}
            />
            <FormControlLabel
              control={<Checkbox checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />}
              label="Save this address to my profile"
            />
          </Paper>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" component="h2" gutterBottom>2. Payment</Typography>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center', p: 2, border: '2px solid',
              borderColor: 'secondary.main', borderRadius: 2, mb: 2 }}>
              <CreditCardIcon color="secondary" />
              <Box>
                <Typography variant="subtitle1">Card payment (demo)</Typography>
                <Typography variant="body2" color="text.secondary">
                  The payment is approved automatically.
                </Typography>
              </Box>
            </Stack>
            <Alert severity="info">
              This is a course project. No real money is charged and no card details are requested or stored.
            </Alert>
          </Paper>
        </Stack>

        <Paper variant="outlined" sx={{ p: 3, position: { md: 'sticky' }, top: { md: 100 } }}>
          <Typography variant="h6" component="h2" gutterBottom>Order summary</Typography>
          <Stack spacing={1} sx={{ mb: 2 }}>
            {items.map((i) => (
              <Stack sx={{ justifyContent: 'space-between' }} key={i.productId} direction="row" spacing={2}>
                <Typography variant="body2">{i.quantity} × {i.name}</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{formatPrice(i.price * i.quantity)}</Typography>
              </Stack>
            ))}
          </Stack>
          <Divider sx={{ mb: 2 }} />
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 3 }}>
            <Typography variant="h6">Total</Typography>
            <Typography variant="h6" color="primary">{formatPrice(total)}</Typography>
          </Stack>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Button fullWidth size="large" variant="contained" color="secondary" startIcon={<LockOutlinedIcon />}
            onClick={placeOrder} disabled={busy || address.trim().length < 10}>
            {busy ? 'Processing payment...' : `Pay ${formatPrice(total)}`}
          </Button>
          <Button fullWidth component={RouterLink} to="/cart" sx={{ mt: 1 }} disabled={busy}>
            Back to cart
          </Button>
        </Paper>
      </Box>
    </>
  );
}
