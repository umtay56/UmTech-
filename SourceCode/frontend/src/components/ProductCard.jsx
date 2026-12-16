import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, Typography } from '@mui/material';
import ProductImage from './ProductImage';
import FavoriteButton from './FavoriteButton';
import { formatPrice } from '../utils/format';

/**
 * One listing in the catalog. Kept simple on purpose: picture, name, price, stock.
 * The whole card opens the product page, where the color or model is chosen.
 */
export default function ProductCard({ card }) {
  const chooseModel = card.optionType === 'DEVICE' && card.optionCount > 1;
  const to = `/products/${card.productId}${chooseModel ? '?pick=1' : ''}`;
  const options = card.optionType === 'COLOR' && card.optionCount > 1 ? `${card.optionCount} colors / versions`
    : chooseModel ? `${card.optionCount} models` : null;

  return (
    <Card sx={{
      height: '100%', borderRadius: 3, position: 'relative', transition: 'box-shadow .2s, transform .2s',
      '&:hover': { boxShadow: '0 8px 24px rgba(11,31,92,0.10)', transform: 'translateY(-2px)' },
    }}>
      <CardActionArea component={RouterLink} to={to}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <ProductImage imageUrl={card.imageUrl} categoryId={card.categoryId} name={card.name} color={card.color}
          height={{ xs: 120, sm: 150 }} />
        <Box sx={{ p: { xs: 1.5, sm: 2 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Typography component="h3" sx={{ fontWeight: 600, lineHeight: 1.35, mb: 0.5, fontSize: { xs: 14, sm: 16 } }}>
            {card.name}
          </Typography>
          {options && <Typography variant="body2" color="text.secondary">{options}</Typography>}
          <Box sx={{ flex: 1 }} />
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1.5,
            columnGap: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontWeight: 700, fontSize: { xs: 16, sm: 18 }, color: 'primary.main' }}>
              {card.fromPrice && (
                <Typography component="span" variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>from</Typography>
              )}
              {formatPrice(card.price)}
            </Typography>
            <Typography variant="body2" sx={{ color: card.inStock ? 'success.main' : 'error.main', whiteSpace: 'nowrap' }}>
              {card.inStock ? 'In stock' : 'Out of stock'}
            </Typography>
          </Box>
        </Box>
      </CardActionArea>
      {/* outside the link area, so clicking the heart does not open the product */}
      {!chooseModel && <FavoriteButton productId={card.productId} sx={{ position: 'absolute', top: 8, right: 8 }} />}
    </Card>
  );
}
