import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import CatalogGrid from './CatalogGrid';
import { getRecent } from '../utils/recent';

/** Products this visitor looked at last (newest first). Hidden when there are none. */
export default function RecentlyViewed({ excludeGroupId, limit = 4 }) {
  // read once per page view; the list changes only when another product page is opened
  const [cards] = useState(() => getRecent().filter((c) => c.groupId !== excludeGroupId).slice(0, limit));
  if (cards.length === 0) return null;
  return (
    <Box component="section">
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>Recently viewed</Typography>
      <CatalogGrid cards={cards} min={200} />
    </Box>
  );
}
