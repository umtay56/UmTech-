import { Box } from '@mui/material';
import ProductCard from './ProductCard';

/** Responsive grid of catalog cards: two columns on phones, as many as fit on larger screens. */
export default function CatalogGrid({ cards, min = 220 }) {
  return (
    <Box sx={{
      display: 'grid',
      gap: { xs: 1.5, sm: 2 },
      gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: `repeat(auto-fill, minmax(${min}px, 1fr))` },
    }}>
      {cards.map((card) => <ProductCard key={card.groupId} card={card} />)}
    </Box>
  );
}
