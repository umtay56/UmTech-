import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Button } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';
import CatalogGrid from '../components/CatalogGrid';
import { api } from '../api/client';
import { useFavorites } from '../context/FavoritesContext';

/** Products the user saved with the heart button. Removing one here takes it off the page at once. */
export default function FavoritesPage() {
  const { isFavorite } = useFavorites();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/api/favorites').then(setProducts).catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!products) return <Loading />;

  const visible = products.filter((p) => isFavorite(p.id));
  // same shape as a catalog card, so the usual product card can show it
  const cards = visible.map((p) => ({
    groupId: p.id, productId: p.id, name: p.name, imageUrl: p.imageUrl, categoryId: p.categoryId, color: p.color,
    price: p.price, inStock: p.stockQuantity > 0, optionType: 'NONE', optionCount: 1,
  }));

  return (
    <>
      <PageTitle title="My favorites"
        subtitle={visible.length ? `${visible.length} saved ${visible.length === 1 ? 'product' : 'products'}` : undefined} />
      {cards.length === 0 ? (
        <EmptyState icon={FavoriteBorderIcon} title="No favorites yet"
          text="Tap the heart on a product to save it here for later."
          action={<Button variant="contained" component={RouterLink} to="/products?productType=ACCESSORY">Browse accessories</Button>} />
      ) : (
        <CatalogGrid cards={cards} />
      )}
    </>
  );
}
