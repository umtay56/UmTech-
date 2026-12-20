import { Chip } from '@mui/material';

export default function StockChip({ quantity }) {
  if (quantity === 0) return <Chip size="small" color="error" label="Out of stock" />;
  if (quantity <= 5) return <Chip size="small" color="warning" label={`Only ${quantity} left`} />;
  return <Chip size="small" color="success" variant="outlined" label="In stock" />;
}
