import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Chip, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';
import { api } from '../api/client';
import { formatDateTime, formatPrice, ORDER_STATUS } from '../utils/format';

/** Transaction history: every past purchase with date, status and the items bought. */
export default function OrderHistoryPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/api/orders').then(setOrders).catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!orders) return <Loading />;

  if (orders.length === 0) {
    return (
      <>
        <PageTitle title="My orders" />
        <EmptyState icon={ReceiptLongOutlinedIcon} title="You have no orders yet"
          text="Your purchases will appear here with their date and status."
          action={<Button variant="contained" component={RouterLink} to="/">Start shopping</Button>} />
      </>
    );
  }

  const totalSpent = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  return (
    <>
      <PageTitle
        title="My orders"
        subtitle={`${orders.length} order${orders.length === 1 ? '' : 's'} · ${formatPrice(totalSpent)} spent in total`}
      />
      <Stack spacing={1.5}>
        {orders.map((order, index) => (
          <OrderAccordion key={order.id} order={order} defaultExpanded={index === 0} />
        ))}
      </Stack>
    </>
  );
}

function OrderAccordion({ order, defaultExpanded }) {
  const status = ORDER_STATUS[order.status];
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <Accordion defaultExpanded={defaultExpanded} variant="outlined" disableGutters sx={{ borderRadius: 2,
      '&:before': { display: 'none' } }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'grid', width: '100%', gap: 1, alignItems: 'center', pr: 2,
          gridTemplateColumns: { xs: '1fr auto', sm: '2fr 2fr 1fr 1fr' } }}>
          <Box>
            <Typography variant="subtitle1">{order.orderNumber}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ display: { sm: 'none' } }}>
              {formatDateTime(order.createdAt)}
            </Typography>
          </Box>
          <Typography color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
            {formatDateTime(order.createdAt)}
          </Typography>
          <Box><Chip size="small" label={status.label} color={status.color} /></Box>
          <Typography sx={{ fontWeight: 700, textAlign: { sm: 'right' } }}>{formatPrice(order.totalAmount)}</Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small" aria-label={`Items of order ${order.orderNumber}`}>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell align="right">Qty</TableCell>
                <TableCell align="right">Unit price</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.productId}>
                  <TableCell>
                    <Box component={RouterLink} to={`/products/${item.productId}`} sx={{ color: 'secondary.main' }}>
                      {item.productName}
                    </Box>
                  </TableCell>
                  <TableCell>{item.sku}</TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                  <TableCell align="right">{formatPrice(item.unitPrice)}</TableCell>
                  <TableCell align="right">{formatPrice(item.lineTotal)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ mt: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" color="text.secondary">Delivery address</Typography>
            <Typography variant="body2">{order.shippingAddress}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Payment</Typography>
            <Typography variant="body2">{order.paymentStatus === 'PAID' ? 'Paid' : 'Failed'} · {itemCount} items</Typography>
          </Box>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
