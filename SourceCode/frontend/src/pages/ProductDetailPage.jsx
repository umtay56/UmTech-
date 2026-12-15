import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Breadcrumbs, Button, Chip, Divider, Link, Paper, Stack, TextField, Typography,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import ProductImage from '../components/ProductImage';
import StockChip from '../components/StockChip';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import QuestionsSection from '../components/QuestionsSection';
import { api } from '../api/client';
import { formatPrice } from '../utils/format';
import { MAX_PER_LINE, useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const notify = useNotify();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setProduct(null);
    setError(null);
    setQuantity(1);
    api.get(`/api/products/${id}`).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!product) return <Loading />;

  const maxQuantity = Math.min(product.stockQuantity, MAX_PER_LINE);
  const soldOut = product.stockQuantity === 0;
  const add = () => {
    addItem(product, quantity);
    notify(`${quantity} × ${product.name} added to cart`);
  };

  return (
    <>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">Home</Link>
        <Link component={RouterLink} to={`/products?categoryId=${product.category.id}`} underline="hover"
          color="inherit">
          {product.category.name}
        </Link>
        <Typography color="text.primary">{product.sku}</Typography>
      </Breadcrumbs>

      <Paper variant="outlined" sx={{ overflow: 'hidden', mb: 4 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' } }}>
          <ProductImage imageUrl={product.imageUrl} categoryId={product.category.id} name={product.name}
            height={340} />
          <Box sx={{ p: { xs: 2, md: 4 } }}>
            <PageTitle title={product.name} />
            <Stack direction="row" sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <Chip label={product.category.name} size="small" />
              <Chip label={`SKU ${product.sku}`} size="small" variant="outlined" />
              {product.color && <Chip label={product.color} size="small" variant="outlined" />}
              {product.variant && <Chip label={product.variant} size="small" variant="outlined" />}
            </Stack>

            <Typography variant="h4" color="primary" sx={{ mb: 0.5 }}>{formatPrice(product.price)}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>VAT included</Typography>
            <StockChip quantity={product.stockQuantity} />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
              <TextField
                type="number"
                label="Quantity"
                size="small"
                value={quantity}
                disabled={soldOut}
                onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, maxQuantity)))}
                slotProps={{ htmlInput: { min: 1, max: maxQuantity } }}
                sx={{ width: 110 }}
              />
              <Button variant="contained" color="secondary" size="large" startIcon={<AddShoppingCartIcon />}
                onClick={add} disabled={soldOut}>
                Add to cart
              </Button>
              <Button variant="outlined" size="large" startIcon={<FlashOnIcon />} disabled={soldOut}
                onClick={() => {
                  addItem(product, quantity);
                  navigate('/cart');
                }}>
                Buy now
              </Button>
            </Stack>

            {product.description && (
              <>
                <Divider sx={{ my: 3 }} />
                <Typography variant="subtitle1" component="h2" gutterBottom>Description</Typography>
                <Typography color="text.secondary">{product.description}</Typography>
              </>
            )}

            <Divider sx={{ my: 3 }} />
            <Typography variant="subtitle1" component="h2" gutterBottom>Compatible devices</Typography>
            {product.compatibleDevices.length === 0 ? (
              <Typography color="text.secondary">
                Universal accessory: works with Samsung devices that have a matching connector.
              </Typography>
            ) : (
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                {product.compatibleDevices.map((d) => (
                  <Chip key={d.id} label={d.modelName} component={RouterLink} to={`/products?deviceId=${d.id}`}
                    clickable variant="outlined" color="secondary" />
                ))}
              </Stack>
            )}
          </Box>
        </Box>
      </Paper>

      <QuestionsSection productId={product.id} />
    </>
  );
}
