import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
  MenuItem, Paper, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination,
  TableRow, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import Loading from '../../components/Loading';
import EditProductDialog from './EditProductDialog';
import { api, query } from '../../api/client';
import { useNotify } from '../../context/NotificationContext';
import { formatDateTime, formatPrice } from '../../utils/format';

const LOW_STOCK = 5;

/**
 * Admin tab "Products & stock": find products, edit price and details, hide/show them in the shop
 * and change their stock. Every stock change is saved in the stock history.
 */
export default function StockTab() {
  const notify = useNotify();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [visibility, setVisibility] = useState(''); // '' = all, 'true' = in shop, 'false' = hidden
  const [lowOnly, setLowOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [stockEditing, setStockEditing] = useState(null);
  const [productEditing, setProductEditing] = useState(null);
  const [history, setHistory] = useState(null);

  useEffect(() => {
    api.get('/api/categories').then(setCategories).catch(() => {});
  }, []);

  // wait until the admin stops typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(() => {
    setError(null);
    api
      .get(`/api/admin/products${query({
        q, categoryId, active: visibility, maxStock: lowOnly ? LOW_STOCK : '', page, size,
      })}`)
      .then(setResult)
      .catch((e) => setError(e.message));
  }, [q, categoryId, visibility, lowOnly, page, size]);

  useEffect(load, [load]);

  /** One-click hide / show. Products are never deleted because past orders still point to them. */
  const toggleActive = async (product) => {
    try {
      await api.patch(`/api/admin/products/${product.id}/active`, { active: !product.active });
      notify(product.active ? `${product.name} is hidden from the shop.` : `${product.name} is back in the shop.`,
        product.active ? 'info' : 'success');
      load();
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  return (
    <Paper variant="outlined">
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' }, p: 2 }}>
        <TextField size="small" label="Search name or SKU" value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1 }} />
        <TextField select size="small" label="Category" value={categoryId} sx={{ minWidth: 180 }}
          onChange={(e) => { setCategoryId(e.target.value); setPage(0); }}>
          <MenuItem value="">All categories</MenuItem>
          {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Visibility" value={visibility} sx={{ minWidth: 150 }}
          onChange={(e) => { setVisibility(e.target.value); setPage(0); }}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="true">In shop</MenuItem>
          <MenuItem value="false">Hidden</MenuItem>
        </TextField>
        <FormControlLabel
          control={<Switch checked={lowOnly} onChange={(e) => { setLowOnly(e.target.checked); setPage(0); }} />}
          label={`Low stock (≤ ${LOW_STOCK})`}
        />
      </Stack>

      {error && <Alert severity="error" sx={{ mx: 2, mb: 2 }}>{error}</Alert>}
      {!result ? <Loading /> : (
        <>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Product</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="center">Stock</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {result.content.map((p) => (
                  <TableRow key={p.id} hover sx={{ opacity: p.active ? 1 : 0.6 }}>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{p.sku}</TableCell>
                    <TableCell>
                      {p.name}
                      {!p.active && <Chip label="Hidden" size="small" icon={<VisibilityOffOutlinedIcon />} sx={{ ml: 1 }} />}
                    </TableCell>
                    <TableCell>{p.categoryName}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{formatPrice(p.price)}</TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={p.stockQuantity}
                        color={p.stockQuantity === 0 ? 'error' : p.stockQuantity <= LOW_STOCK ? 'warning' : 'default'} />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" startIcon={<EditOutlinedIcon />} onClick={() => setProductEditing(p)}
                        aria-label={`Edit ${p.name}`}>
                        Edit
                      </Button>
                      <Button size="small" startIcon={<Inventory2OutlinedIcon />} onClick={() => setStockEditing(p)}
                        aria-label={`Change stock of ${p.name}`}>
                        Stock
                      </Button>
                      <Tooltip title={p.active ? 'Hide from shop' : 'Show in shop'}>
                        <IconButton size="small" onClick={() => toggleActive(p)}
                          aria-label={p.active ? `Hide ${p.name} from shop` : `Show ${p.name} in shop`}>
                          {p.active ? <VisibilityOutlinedIcon fontSize="small" /> : <VisibilityOffOutlinedIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Stock history">
                        <IconButton size="small" onClick={() => setHistory(p)} aria-label={`Stock history of ${p.name}`}>
                          <HistoryIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {result.content.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No products match these filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={result.totalElements}
            page={page}
            rowsPerPage={size}
            rowsPerPageOptions={[10, 20, 50]}
            onPageChange={(_, value) => setPage(value)}
            onRowsPerPageChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}
          />
        </>
      )}

      {stockEditing && <StockDialog product={stockEditing} onClose={() => setStockEditing(null)} onSaved={load} />}
      {productEditing && (
        <EditProductDialog productId={productEditing.id} onClose={() => setProductEditing(null)} onSaved={load} />
      )}
      {history && <HistoryDialog product={history} onClose={() => setHistory(null)} />}
    </Paper>
  );
}

const MOVEMENTS = {
  STOCK_IN: { label: 'Stock in', help: 'Add received items to the current stock.' },
  STOCK_OUT: { label: 'Stock out', help: 'Remove damaged or lost items from the stock.' },
  ADJUSTMENT: { label: 'Set exact count', help: 'Use after counting: the stock becomes this number.' },
};

function StockDialog({ product, onClose, onSaved }) {
  const notify = useNotify();
  const [type, setType] = useState('STOCK_IN');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const amount = Number(quantity);
  const current = product.stockQuantity;
  let next = null;
  if (quantity !== '' && amount >= 0) {
    if (type === 'STOCK_IN') next = current + amount;
    else if (type === 'STOCK_OUT') next = current - amount;
    else next = amount;
  }
  const valid = next !== null && next >= 0 && next !== current && Number.isInteger(amount);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const movement = await api.patch(`/api/admin/products/${product.id}/stock`, {
        movementType: type,
        quantity: amount,
        reason: reason.trim() || null,
      });
      notify(`Stock of ${product.sku} is now ${movement.newStock}.`);
      onSaved();
      onClose();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Change stock</DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 0.5 }}>{product.name}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          SKU {product.sku} · current stock <strong>{current}</strong>
        </Typography>
        <ToggleButtonGroup exclusive fullWidth size="small" color="secondary" value={type}
          onChange={(_, value) => value && setType(value)} sx={{ mb: 1 }}>
          {Object.entries(MOVEMENTS).map(([key, m]) => (
            <ToggleButton key={key} value={key}>{m.label}</ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{MOVEMENTS[type].help}</Typography>
        <Stack spacing={2}>
          <TextField autoFocus type="number" label={type === 'ADJUSTMENT' ? 'New stock count' : 'Quantity'}
            value={quantity} onChange={(e) => setQuantity(e.target.value)} slotProps={{ htmlInput: { min: 0 } }}
            error={next !== null && next < 0}
            helperText={next === null ? ' ' : next < 0 ? 'Stock cannot go below zero.' : `New stock will be ${next}`} />
          <TextField label="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Delivery from Samsung, damaged in storage" slotProps={{ htmlInput: { maxLength: 300 } }} />
        </Stack>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={!valid || busy}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}

const TYPE_LABEL = { STOCK_IN: 'Stock in', STOCK_OUT: 'Stock out', ADJUSTMENT: 'Adjustment', ORDER: 'Order' };

function HistoryDialog({ product, onClose }) {
  const [movements, setMovements] = useState(null);

  useEffect(() => {
    api.get(`/api/admin/products/${product.id}/stock-movements`).then(setMovements).catch(() => setMovements([]));
  }, [product.id]);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Stock history · {product.sku}</DialogTitle>
      <DialogContent>
        {!movements ? <Loading /> : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Change</TableCell>
                  <TableCell align="right">Stock</TableCell>
                  <TableCell>Reason</TableCell>
                  <TableCell>By</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {movements.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(m.createdAt)}</TableCell>
                    <TableCell>{TYPE_LABEL[m.movementType]}</TableCell>
                    <TableCell align="right" sx={{ color: m.quantity < 0 ? 'error.main' : 'success.main', fontWeight: 600 }}>
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </TableCell>
                    <TableCell align="right">{m.previousStock} → {m.newStock}</TableCell>
                    <TableCell>{m.reason}</TableCell>
                    <TableCell>{m.performedBy}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
