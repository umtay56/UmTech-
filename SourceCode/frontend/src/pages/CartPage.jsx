import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Button, Divider, IconButton, Paper, Stack, TextField, Tooltip, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { MAX_PER_LINE, useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';
import { formatPrice } from '../utils/format';

export default function CartPage() {
  const { items, total, count, setQuantity, removeItem } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <>
        <PageTitle title="Your cart" />
        <EmptyState
          icon={ShoppingCartOutlinedIcon}
          title="Your cart is empty"
          text="Find the right part by selecting your Samsung model."
          action={<Button variant="contained" component={RouterLink} to="/">Start shopping</Button>}
        />
      </>
    );
  }

  return (
    <>
      <PageTitle title="Your cart" subtitle={`${count} item${count === 1 ? '' : 's'}`} />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, alignItems: 'start' }}>
        <Paper variant="outlined">
          {items.map((item, index) => (
            <Box key={item.productId}>
              {index > 0 && <Divider />}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, p: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography component={RouterLink} to={`/products/${item.productId}`} variant="subtitle1"
                    sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                    {item.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    SKU {item.sku} · {formatPrice(item.price)} each
                  </Typography>
                </Box>
                <Stack sx={{ alignItems: 'center' }} direction="row" spacing={2}>
                  <TextField
                    type="number"
                    size="small"
                    label="Qty"
                    value={item.quantity}
                    onChange={(e) => setQuantity(item.productId, Number(e.target.value) || 1)}
                    slotProps={{
                      htmlInput: {
                        min: 1,
                        max: Math.min(item.stockQuantity, MAX_PER_LINE),
                        'aria-label': `Quantity of ${item.name}`,
                      },
                    }}
                    sx={{ width: 80 }}
                  />
                  <Typography sx={{ width: 110, textAlign: 'right', fontWeight: 600 }}>
                    {formatPrice(item.price * item.quantity)}
                  </Typography>
                  <Tooltip title="Remove">
                    <IconButton onClick={() => removeItem(item.productId)} aria-label={`Remove ${item.name}`}>
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            </Box>
          ))}
        </Paper>

        <Paper variant="outlined" sx={{ p: 3, position: { md: 'sticky' }, top: { md: 100 } }}>
          <Typography variant="h6" gutterBottom>Order summary</Typography>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1 }}>
            <Typography color="text.secondary">Products</Typography>
            <Typography>{formatPrice(total)}</Typography>
          </Stack>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
            <Typography color="text.secondary">Shipping</Typography>
            <Typography color="success.main">Free</Typography>
          </Stack>
          <Divider sx={{ mb: 2 }} />
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 3 }}>
            <Typography variant="h6">Total</Typography>
            <Typography variant="h6" color="primary">{formatPrice(total)}</Typography>
          </Stack>
          <Button fullWidth size="large" variant="contained" color="secondary" startIcon={<LockOutlinedIcon />}
            onClick={() => navigate('/checkout')}>
            {isLoggedIn ? 'Go to checkout' : 'Sign in to checkout'}
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
            Prices include VAT.
          </Typography>
        </Paper>
      </Box>
    </>
  );
}
