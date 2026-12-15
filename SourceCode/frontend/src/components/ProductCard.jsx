import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ProductImage from './ProductImage';
import StockChip from './StockChip';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const notify = useNotify();
  const soldOut = product.stockQuantity === 0;

  const add = () => {
    addItem(product, 1);
    notify(`${product.name} added to cart`);
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'box-shadow .2s',
      '&:hover': { boxShadow: '0 6px 20px rgba(11,31,92,0.12)' } }}>
      <CardActionArea component={RouterLink} to={`/products/${product.id}`} sx={{ flex: 1, display: 'flex',
        flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
        <ProductImage imageUrl={product.imageUrl} categoryId={product.categoryId} name={product.name} height={140} />
        <CardContent sx={{ flex: 1, pb: 1 }}>
          <Chip label={product.categoryName} size="small" variant="outlined" sx={{ mb: 1 }} />
          <Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.3, mb: 0.5 }}>
            {product.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">SKU {product.sku}</Typography>
        </CardContent>
      </CardActionArea>
      <Box sx={{ px: 2, pb: 2 }}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6" color="primary">{formatPrice(product.price)}</Typography>
          <StockChip quantity={product.stockQuantity} />
        </Stack>
        <Button fullWidth variant="contained" color="secondary" startIcon={<AddShoppingCartIcon />}
          onClick={add} disabled={soldOut}>
          {soldOut ? 'Out of stock' : 'Add to cart'}
        </Button>
      </Box>
    </Card>
  );
}
