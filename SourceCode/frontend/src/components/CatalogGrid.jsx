import { Box } from '@mui/material';
import ProductCard from './ProductCard';

/** Responsive grid of catalog cards. */
export default function CatalogGrid({ cards, min = 220 }) {
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))` }}>
      {cards.map((card) => <ProductCard key={card.groupId} card={card} />)}
    </Box>
  );
}
