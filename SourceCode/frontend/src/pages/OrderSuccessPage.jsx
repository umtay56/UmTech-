import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import { api } from '../api/client';
import { formatDateTime, formatPrice } from '../utils/format';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/api/orders/${id}`).then(setOrder).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!order) return <Loading />;

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto' }}>
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <CheckCircleOutlineIcon color="success" sx={{ fontSize: 72 }} />
        <PageTitle title="Thank you for your order!" />
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Your payment was approved and the order is confirmed.
        </Typography>
        <Stack spacing={1} sx={{ textAlign: 'left', bgcolor: '#F4F6FB', p: 2, borderRadius: 2, mb: 3 }}>
          <Row label="Order number" value={order.orderNumber} />
          <Row label="Date" value={formatDateTime(order.createdAt)} />
          <Row label="Items" value={order.items.reduce((s, i) => s + i.quantity, 0)} />
          <Row label="Total paid" value={formatPrice(order.totalAmount)} />
        </Stack>
        <Stack sx={{ justifyContent: 'center' }} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button variant="contained" component={RouterLink} to="/orders">View my orders</Button>
          <Button variant="outlined" component={RouterLink} to="/">Continue shopping</Button>
        </Stack>
      </Paper>
    </Box>
  );
}

function Row({ label, value }) {
  return (
    <Stack sx={{ justifyContent: 'space-between' }} direction="row">
      <Typography color="text.secondary">{label}</Typography>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Stack>
  );
}
