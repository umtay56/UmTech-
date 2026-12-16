import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardActionArea, Chip, LinearProgress, Paper, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, Typography,
} from '@mui/material';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import Loading from '../../components/Loading';
import { api } from '../../api/client';
import { formatDateTime, formatPrice, ORDER_STATUS } from '../../utils/format';

/**
 * First admin screen: what needs attention today.
 * Each number card opens the tab where the admin can act on it.
 */
export default function OverviewTab({ onOpen }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/api/admin/summary').then(setSummary).catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!summary) return <Loading />;

  const stockWarnings = summary.lowStockCount + summary.outOfStockCount;

  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
        <StatCard icon={PaymentsOutlinedIcon} label="Sales" value={formatPrice(summary.revenue)}
          note={`${summary.orderCount} ${summary.orderCount === 1 ? "order" : "orders"}, cancelled ones not counted`} onClick={() => onOpen('orders')} />
        <StatCard icon={LocalShippingOutlinedIcon} label="Orders to ship" value={summary.openOrders}
          note="Pending or confirmed" highlight={summary.openOrders > 0} onClick={() => onOpen('orders')} />
        <StatCard icon={QuestionAnswerOutlinedIcon} label="Unanswered questions" value={summary.unansweredQuestions}
          note="Customers are waiting" highlight={summary.unansweredQuestions > 0} onClick={() => onOpen('messages')} />
        <StatCard icon={WarningAmberOutlinedIcon} label="Stock warnings" value={stockWarnings}
          note={`${summary.outOfStockCount} sold out, ${summary.lowStockCount} with ${summary.lowStockLimit} or fewer`}
          highlight={stockWarnings > 0} onClick={() => onOpen('stock')} />
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' } }}>
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Orders by status</Typography>
          <Stack spacing={1.5}>
            {Object.entries(ORDER_STATUS).map(([key, status]) => {
              const count = summary.ordersByStatus[key] ?? 0;
              const share = summary.orderCount ? (count / summary.orderCount) * 100 : 0;
              return (
                <Box key={key}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2">{status.label}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{count}</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={share}
                    color={status.color === 'default' ? 'primary' : status.color}
                    sx={{ height: 8, borderRadius: 4 }} aria-label={`${status.label}: ${count}`} />
                </Box>
              );
            })}
          </Stack>
          <Stack direction="row" spacing={3} sx={{ mt: 3 }}>
            <SmallNumber label="Customers" value={summary.customerCount} />
            <SmallNumber label="Products in shop" value={summary.activeProducts.toLocaleString('en-US')} />
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2.5, overflowX: 'auto' }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6">Latest orders</Typography>
            <Button size="small" onClick={() => onOpen('orders')}>All orders</Button>
          </Stack>
          {summary.recentOrders.length === 0 ? (
            <Typography color="text.secondary">No orders yet.</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {summary.recentOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{o.orderNumber}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDateTime(o.createdAt)}</Typography>
                    </TableCell>
                    <TableCell>{o.customerName || o.customerEmail}</TableCell>
                    <TableCell>
                      <Chip size="small" label={ORDER_STATUS[o.status].label} color={ORDER_STATUS[o.status].color} />
                    </TableCell>
                    <TableCell align="right">{formatPrice(o.totalAmount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Paper>
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">Running low</Typography>
          <Button size="small" onClick={() => onOpen('stock')}>Change stock</Button>
        </Stack>
        {summary.lowStockProducts.length === 0 ? (
          <Typography color="text.secondary">Every product has more than {summary.lowStockLimit} in stock.</Typography>
        ) : (
          <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            {summary.lowStockProducts.map((p) => (
              <Stack key={p.id} direction="row" spacing={1}
                sx={{ alignItems: 'center', justifyContent: 'space-between', py: 0.75, borderBottom: 1, borderColor: 'divider' }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" noWrap>{p.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{p.sku}</Typography>
                </Box>
                <Chip size="small" color={p.stockQuantity === 0 ? 'error' : 'warning'}
                  label={p.stockQuantity === 0 ? 'Sold out' : `${p.stockQuantity} left`} />
              </Stack>
            ))}
          </Box>
        )}
      </Paper>
    </Stack>
  );
}

function StatCard({ icon: Icon, label, value, note, highlight, onClick }) {
  return (
    <Card variant="outlined" sx={{ borderRadius: 3, borderColor: highlight ? 'secondary.main' : 'divider' }}>
      <CardActionArea onClick={onClick} sx={{ p: 2, height: '100%' }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
          <Box sx={{ width: 34, height: 34, borderRadius: 2, display: 'grid', placeItems: 'center',
            bgcolor: highlight ? 'secondary.main' : 'action.hover', color: highlight ? 'white' : 'primary.main' }}>
            <Icon fontSize="small" />
          </Box>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
        </Stack>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>{value}</Typography>
        <Typography variant="caption" color="text.secondary">{note}</Typography>
      </CardActionArea>
    </Card>
  );
}

function SmallNumber({ label, value }) {
  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>{value}</Typography>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
    </Box>
  );
}
