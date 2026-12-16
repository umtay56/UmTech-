import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert, Autocomplete, Box, Breadcrumbs, Button, Chip, Divider, Link, Paper, Stack, TextField, ToggleButton,
  Typography,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import BuildCircleOutlinedIcon from '@mui/icons-material/BuildCircleOutlined';
import ProductImage from '../components/ProductImage';
import StockChip from '../components/StockChip';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import QuestionsSection from '../components/QuestionsSection';
import RecentlyViewed from '../components/RecentlyViewed';
import FavoriteButton from '../components/FavoriteButton';
import { addRecent } from '../utils/recent';
import { api } from '../api/client';
import { formatPrice } from '../utils/format';
import { compareSeries, getMyDevice, setMyDevice } from '../utils/devices';
import { MAX_PER_LINE, useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';

/**
 * Product page. A listing's options (colors of a part, or the device a case is made for)
 * are chosen here, like a shoe size: each option is its own product, so choosing one
 * simply opens that product's page in place.
 */
export default function ProductDetailPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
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

  const choosesDevice = product?.optionType === 'DEVICE';
  // ?pick=1: opened from a card that lists every model, so no model is chosen yet
  const picking = choosesDevice && params.get('pick') === '1';

  // when picking, start with the customer's own model if this listing has it
  useEffect(() => {
    if (!picking) return;
    const mine = getMyDevice();
    const match = mine && product.options.find((o) => o.optionName === mine.modelName);
    if (match) navigate(`/products/${match.productId}`, { replace: true });
  }, [picking, product, navigate]);

  // remember the product for "Recently viewed" (not while the model is still being chosen)
  useEffect(() => {
    if (product && !picking) addRecent(product);
  }, [product, picking]);

  const minPrice = useMemo(
    () => (product?.options.length ? Math.min(...product.options.map((o) => o.price)) : null),
    [product],
  );

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!product) return <Loading />;

  const openOption = (productId) => navigate(`/products/${productId}`, { replace: true });
  const maxQuantity = Math.min(product.stockQuantity, MAX_PER_LINE);
  const soldOut = product.stockQuantity === 0;
  const canBuy = !picking && !soldOut;
  const isSparePart = product.category.productType === 'SPARE_PART';
  const original = isSparePart && !product.sku.startsWith('UT-');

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
        <Typography color="text.primary">{product.groupName}</Typography>
      </Breadcrumbs>

      <Paper variant="outlined" sx={{ overflow: 'hidden', mb: 4, borderRadius: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' } }}>
          <ProductImage imageUrl={product.imageUrl} categoryId={product.category.id} name={product.name}
            color={product.optionType === 'COLOR' ? product.optionName : product.color}
            height={360} />
          <Box sx={{ p: { xs: 2.5, md: 4 } }}>
            <PageTitle title={product.groupName}
              subtitle={choosesDevice && !picking ? `for ${product.optionName}` : null} sx={{ mb: 1.5 }} />

            <Stack direction="row" sx={{ mb: 2.5, flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              {isSparePart && (original ? (
                <Chip icon={<VerifiedOutlinedIcon />} label="Original Samsung part" size="small" color="secondary" />
              ) : (
                <Chip icon={<BuildCircleOutlinedIcon />} label="Compatible part" size="small" variant="outlined" />
              ))}
              {!picking && <Typography variant="body2" color="text.secondary">SKU {product.sku}</Typography>}
            </Stack>

            <Typography variant="h4" color="primary" sx={{ mb: 0.25 }}>
              {picking && minPrice !== null && (
                <Typography component="span" variant="h6" color="text.secondary" sx={{ mr: 1 }}>from</Typography>
              )}
              {formatPrice(picking && minPrice !== null ? minPrice : product.price)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>VAT included</Typography>

            {product.optionType === 'COLOR' && (
              <ColorOptions product={product} onSelect={openOption} />
            )}
            {choosesDevice && (
              <DeviceOptions product={product} picking={picking} onSelect={(option) => {
                if (option.deviceId) setMyDevice({ id: option.deviceId, modelName: option.optionName });
                openOption(option.productId);
              }} />
            )}

            {!picking && <StockChip quantity={product.stockQuantity} />}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
              <TextField
                type="number"
                label="Quantity"
                size="small"
                value={quantity}
                disabled={!canBuy}
                onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, maxQuantity)))}
                slotProps={{ htmlInput: { min: 1, max: maxQuantity } }}
                sx={{ width: 110 }}
              />
              <Button variant="contained" color="secondary" size="large" startIcon={<AddShoppingCartIcon />}
                onClick={add} disabled={!canBuy}>
                {picking ? 'Choose your model first' : 'Add to cart'}
              </Button>
              <Button variant="outlined" size="large" startIcon={<FlashOnIcon />} disabled={!canBuy}
                onClick={() => {
                  addItem(product, quantity);
                  navigate('/cart');
                }}>
                Buy now
              </Button>
              {!picking && <FavoriteButton productId={product.id} variant="button" />}
            </Stack>

            {product.description && (
              <>
                <Divider sx={{ my: 3 }} />
                <Typography variant="subtitle1" component="h2" gutterBottom>Description</Typography>
                <Typography color="text.secondary">{product.description}</Typography>
              </>
            )}

            {!choosesDevice && (
              <>
                <Divider sx={{ my: 3 }} />
                <Typography variant="subtitle1" component="h2" gutterBottom>Compatible devices</Typography>
                {product.compatibleDevices.length === 0 ? (
                  <Typography color="text.secondary">
                    Universal accessory: works with Samsung devices that have a matching connector.
                  </Typography>
                ) : (
                  <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                    {product.compatibleDevices.map((d) => (
                      <Chip key={d.id} label={d.modelName} component={RouterLink} to={`/devices/${d.id}`}
                        clickable variant="outlined" color="secondary" />
                    ))}
                  </Stack>
                )}
              </>
            )}
          </Box>
        </Box>
      </Paper>

      {!picking && <QuestionsSection productId={product.id} />}
      <Box sx={{ mt: 5 }}>
        <RecentlyViewed key={product.id} excludeGroupId={product.groupId} />
      </Box>
    </>
  );
}

/** Colors / versions of a part, as buttons. Sold-out options stay visible but faded. */
function ColorOptions({ product, onSelect }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
        Color / version: <Box component="span" sx={{ fontWeight: 400 }}>{product.optionName}</Box>
      </Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        {product.options.map((o) => (
          <ToggleButton
            key={o.productId}
            value={o.productId}
            selected={o.productId === product.id}
            onChange={() => onSelect(o.productId)}
            size="small"
            sx={{
              textTransform: 'none', borderRadius: 2, px: 1.5, opacity: o.stockQuantity === 0 ? 0.55 : 1,
              '&.Mui-selected': { borderColor: 'secondary.main', color: 'secondary.main', bgcolor: 'rgba(10,61,156,0.08)' },
            }}
            title={o.stockQuantity === 0 ? 'Out of stock' : formatPrice(o.price)}
          >
            {o.optionName}
          </ToggleButton>
        ))}
      </Stack>
    </Box>
  );
}

/** "Choose your model" for accessories made for many devices. */
function DeviceOptions({ product, picking, onSelect }) {
  const options = useMemo(
    () => [...product.options].sort((a, b) => compareSeries(a.series ?? '', b.series ?? '')
      || a.optionName.localeCompare(b.optionName, 'en', { numeric: true })),
    [product.options],
  );
  const selected = picking ? null : options.find((o) => o.productId === product.id) ?? null;

  return (
    <Box sx={{ mb: 2, maxWidth: 420 }}>
      <Autocomplete
        options={options}
        groupBy={(o) => o.series ?? 'Other'}
        value={selected}
        disableClearable={Boolean(selected)}
        onChange={(_, option) => option && onSelect(option)}
        getOptionLabel={(o) => o.optionName}
        isOptionEqualToValue={(a, b) => a.productId === b.productId}
        renderOption={({ key, ...props }, o) => (
          <li key={key} {...props} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <span>{o.optionName}</span>
            <span style={{ opacity: 0.6, fontSize: 13 }}>
              {o.stockQuantity === 0 ? 'Out of stock' : formatPrice(o.price)}
            </span>
          </li>
        )}
        renderInput={(p) => (
          <TextField {...p} label="Your model" placeholder="Type your model, e.g. A54"
            error={false} helperText={picking ? 'Choose your model to see its price and stock.' : ' '} />
        )}
      />
    </Box>
  );
}
