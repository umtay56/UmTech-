import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, MenuItem, Paper,
  Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography,
} from '@mui/material';
import Loading from '../../components/Loading';
import { api, query } from '../../api/client';
import { useNotify } from '../../context/NotificationContext';
import { formatDateTime, formatPrice, ORDER_STATUS } from '../../utils/format';

/** Admin tab "Orders": all customer orders; the status can be moved forward or the order cancelled. */
export default function OrdersTab() {
  const notify = useNotify();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const load = useCallback(() => {
    setError(null);
    api.get(`/api/admin/orders${query({ status, page, size })}`).then(setResult).catch((e) => setError(e.message));
  }, [status, page, size]);

  useEffect(load, [load]);

  const changeStatus = async (order, newStatus) => {
    try {
      await api.patch(`/api/admin/orders/${order.id}/status`, { status: newStatus });
      notify(`${order.orderNumber} is now ${ORDER_STATUS[newStatus].label.toLowerCase()}.`);
      load();
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  return (
    <Paper variant="outlined">
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', p: 2 }}>
        <TextField select size="small" label="Status" value={status} sx={{ minWidth: 180 }}
          onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
          <MenuItem value="">All orders</MenuItem>
          {Object.entries(ORDER_STATUS).map(([key, s]) => <MenuItem key={key} value={key}>{s.label}</MenuItem>)}
        </TextField>
        {result && <Typography color="text.secondary">{result.totalElements} orders</Typography>}
      </Stack>

      {error && <Alert severity="error" sx={{ mx: 2, mb: 2 }}>{error}</Alert>}
      {!result ? <Loading /> : (
        <>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {result.content.map((o) => (
                  <TableRow key={o.id} hover>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{o.orderNumber}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(o.createdAt)}</TableCell>
                    <TableCell>
                      {o.customerName}
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{o.customerEmail}</Typography>
                    </TableCell>
                    <TableCell>
                      {o.items.map((i) => (
                        <Typography key={i.productId} variant="body2">{i.quantity} × {i.productName}</Typography>
                      ))}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{formatPrice(o.totalAmount)}</TableCell>
                    <TableCell>
                      {o.status === 'CANCELLED' ? (
                        <Chip size="small" label="Cancelled" color="error" />
                      ) : (
                        <TextField select size="small" value={o.status} sx={{ minWidth: 140 }}
                          slotProps={{ htmlInput: { 'aria-label': `Status of ${o.orderNumber}` } }}
                          onChange={(e) => (e.target.value === 'CANCELLED'
                            ? setCancelling(o)
                            : changeStatus(o, e.target.value))}>
                          {Object.entries(ORDER_STATUS).map(([key, s]) => (
                            <MenuItem key={key} value={key}>{s.label}</MenuItem>
                          ))}
                        </TextField>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {result.content.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No orders yet.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination component="div" count={result.totalElements} page={page} rowsPerPage={size}
            rowsPerPageOptions={[10, 20, 50]} onPageChange={(_, value) => setPage(value)}
            onRowsPerPageChange={(e) => { setSize(Number(e.target.value)); setPage(0); }} />
        </>
      )}

      <Dialog open={Boolean(cancelling)} onClose={() => setCancelling(null)}>
        <DialogTitle>Cancel order {cancelling?.orderNumber}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The items will be put back into stock. A cancelled order cannot be changed again.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelling(null)}>Keep order</Button>
          <Button color="error" variant="contained"
            onClick={() => { changeStatus(cancelling, 'CANCELLED'); setCancelling(null); }}>
            Cancel order
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
