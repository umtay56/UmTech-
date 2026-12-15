import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert, Autocomplete, Badge, Box, Button, Chip, Divider, Drawer, FormControlLabel, IconButton, InputAdornment,
  MenuItem, Pagination, Paper, Radio, RadioGroup, Stack, Switch, TextField, Typography,
} from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import TuneIcon from '@mui/icons-material/Tune';
import CloseIcon from '@mui/icons-material/Close';
import CatalogGrid from '../components/CatalogGrid';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';
import PageBanner from '../components/PageBanner';
import partsBanner from '../assets/photos/banner-phones.jpg';
import accessoriesBanner from '../assets/photos/banner-accessories.jpg';
import { api, query } from '../api/client';
import { compareModels, compareSeries, loadDevices } from '../utils/devices';

const PAGE_SIZE = 24;

// photo headers of the two main pages (only when no narrower filter is chosen)
const BANNERS = {
  SPARE_PART: [partsBanner, 'center 35%', 'Original Samsung and compatible parts for every Galaxy.'],
  ACCESSORY: [accessoriesBanner, 'center', 'Chargers, cables, cases, screen protectors and more.'],
};

const SORTS = [
  ['RECOMMENDED', 'Recommended'],
  ['PRICE_ASC', 'Price: low to high'],
  ['PRICE_DESC', 'Price: high to low'],
  ['NAME', 'Name: A to Z'],
];

// filters that narrow the list (q and productType decide the page itself, so they are not counted)
const FILTER_KEYS = ['categoryId', 'deviceId', 'origin', 'inStock', 'minPrice', 'maxPrice'];

/**
 * Catalog with filters and sorting. Everything lives in the URL
 * (?productType=&categoryId=&deviceId=&q=&origin=&inStock=&minPrice=&maxPrice=&sort=&page=),
 * so a filtered list can be bookmarked or shared, and the back button works.
 * Desktop: filters on the left. Phones: a "Filters" button opens them in a drawer.
 */
export default function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const get = (key) => params.get(key) ?? '';
  const productType = get('productType');
  const q = get('q');
  const sort = get('sort') || 'RECOMMENDED';
  const page = Number(params.get('page') ?? 1);

  const [categories, setCategories] = useState([]);
  const [devices, setDevices] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    api.get('/api/categories').then(setCategories).catch(() => {});
    loadDevices()
      .then((list) => setDevices([...list].sort((a, b) => compareSeries(a.series, b.series) || compareModels(a, b))))
      .catch(() => {});
  }, []);

  const apiQuery = query({
    categoryId: get('categoryId'),
    deviceId: get('deviceId'),
    q,
    productType,
    origin: get('origin'),
    inStock: get('inStock') ? 'true' : '',
    minPrice: get('minPrice'),
    maxPrice: get('maxPrice'),
    sort: sort === 'RECOMMENDED' ? '' : sort,
    page: page - 1,
    size: PAGE_SIZE,
  });

  useEffect(() => {
    setResult(null);
    setError(null);
    api.get(`/api/catalog${apiQuery}`).then(setResult).catch((e) => setError(e.message));
  }, [apiQuery]);

  const category = categories.find((c) => String(c.id) === get('categoryId'));
  const device = devices.find((d) => String(d.id) === get('deviceId')) ?? null;

  /** Changes filters and goes back to page 1. */
  const setFilters = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    next.delete('page');
    setParams(next);
  };

  /** Keeps the page itself (search, spare parts / accessories), clears the rest. */
  const clearFilters = () => setFilters(Object.fromEntries(FILTER_KEYS.map((k) => [k, ''])));
  const activeFilters = FILTER_KEYS.filter((k) => get(k)).length;

  let title = 'All products';
  if (productType === 'ACCESSORY') title = 'Accessories';
  if (productType === 'SPARE_PART') title = 'Spare parts';
  if (device) title = `Parts for ${device.modelName}`;
  else if (category) title = category.name;
  else if (q) title = `Results for "${q}"`;

  const panel = (
    <FilterPanel
      get={get}
      productType={productType}
      categories={categories}
      devices={devices}
      device={device}
      category={category}
      setFilters={setFilters}
      clearFilters={clearFilters}
      activeFilters={activeFilters}
    />
  );

  return (
    <>
      {BANNERS[productType] && !category && !device && !q ? (
        <PageBanner photo={BANNERS[productType][0]} position={BANNERS[productType][1]} title={title}
          subtitle={BANNERS[productType][2]} />
      ) : <PageTitle title={title} />}

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '250px 1fr' }, alignItems: 'start' }}>
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, display: { xs: 'none', md: 'block' } }}>
          {panel}
        </Paper>

        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2, flexWrap: 'wrap', rowGap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Badge badgeContent={activeFilters} color="secondary"><TuneIcon /></Badge>}
              onClick={() => setDrawerOpen(true)}
              sx={{ display: { md: 'none' } }}
            >
              Filters
            </Button>
            <Typography color="text.secondary" sx={{ flex: 1 }}>
              {result ? `${result.totalElements} item${result.totalElements === 1 ? '' : 's'}` : ' '}
            </Typography>
            <TextField
              select
              size="small"
              label="Sort by"
              value={sort}
              onChange={(e) => setFilters({ sort: e.target.value === 'RECOMMENDED' ? '' : e.target.value })}
              sx={{ minWidth: 190 }}
            >
              {SORTS.map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
          </Stack>

          {q && <Chip label={`Search: ${q}`} onDelete={() => setFilters({ q: '' })} sx={{ mb: 2 }} />}

          {error && <Alert severity="error">{error}</Alert>}
          {!error && !result && <Loading />}
          {result && result.content.length === 0 && (
            <EmptyState
              icon={SearchOffIcon}
              title="No products found"
              text="Try another model, a wider price range or fewer filters."
              action={<Button variant="outlined" onClick={clearFilters}>Clear filters</Button>}
            />
          )}
          {result && result.content.length > 0 && (
            <>
              <CatalogGrid cards={result.content} min={200} />
              {result.totalPages > 1 && (
                <Stack sx={{ alignItems: 'center', mt: 4 }}>
                  <Pagination
                    count={result.totalPages}
                    page={page}
                    color="primary"
                    onChange={(_, value) => {
                      const next = new URLSearchParams(params);
                      next.set('page', value);
                      setParams(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                    Page {page} of {result.totalPages}
                  </Typography>
                </Stack>
              )}
            </>
          )}
        </Box>
      </Box>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { sx: { width: 'min(320px, 88vw)', p: 2.5 } } }}>
        <Stack direction="row" sx={{ alignItems: 'center', mb: 1 }}>
          <Typography variant="h6" sx={{ flex: 1 }}>Filters</Typography>
          <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close filters"><CloseIcon /></IconButton>
        </Stack>
        {panel}
        <Button variant="contained" fullWidth sx={{ mt: 3 }} onClick={() => setDrawerOpen(false)}>
          {result ? `Show ${result.totalElements} items` : 'Show items'}
        </Button>
      </Drawer>
    </>
  );
}

function FilterPanel({ get, productType, categories, devices, device, category, setFilters, clearFilters, activeFilters }) {
  // "Original / Compatible" only matters for spare parts (all accessories are UmTech products)
  const showOrigin = productType !== 'ACCESSORY' && category?.productType !== 'ACCESSORY';

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" sx={{ alignItems: 'center', minHeight: 30 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, flex: 1, display: { xs: 'none', md: 'block' } }}>
          Filters
        </Typography>
        {activeFilters > 0 && <Button size="small" onClick={clearFilters}>Clear all</Button>}
      </Stack>

      <TextField
        select
        label="Category"
        size="small"
        value={get('categoryId')}
        onChange={(e) => setFilters({ categoryId: e.target.value })}
      >
        <MenuItem value="">All categories</MenuItem>
        {categories.filter((c) => !productType || c.productType === productType).map((c) => (
          <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>
        ))}
      </TextField>

      <Autocomplete
        size="small"
        options={devices}
        groupBy={(d) => d.series}
        value={device}
        onChange={(_, value) => setFilters({ deviceId: value ? String(value.id) : '' })}
        getOptionLabel={(d) => d.modelName}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        renderInput={(p) => <TextField {...p} label="Fits my device" placeholder="Type your model" />}
      />

      {showOrigin && (
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Part type</Typography>
          <RadioGroup value={get('origin')} onChange={(e) => setFilters({ origin: e.target.value })}>
            <FormControlLabel value="" control={<Radio size="small" />} label="All parts" />
            <FormControlLabel value="ORIGINAL" control={<Radio size="small" />} label="Original Samsung" />
            <FormControlLabel value="COMPATIBLE" control={<Radio size="small" />} label="Compatible (lower price)" />
          </RadioGroup>
        </Box>
      )}

      <Divider />

      <PriceRange
        min={get('minPrice')}
        max={get('maxPrice')}
        onApply={(minPrice, maxPrice) => setFilters({ minPrice, maxPrice })}
      />

      <FormControlLabel
        control={(
          <Switch
            checked={Boolean(get('inStock'))}
            onChange={(e) => setFilters({ inStock: e.target.checked ? '1' : '' })}
          />
        )}
        label="In stock only"
      />
    </Stack>
  );
}

/** Two price boxes; the filter is applied with Enter or when leaving the box. */
function PriceRange({ min, max, onApply }) {
  const [from, setFrom] = useState(min);
  const [to, setTo] = useState(max);

  useEffect(() => {
    setFrom(min);
    setTo(max);
  }, [min, max]);

  const clean = (v) => (v === '' || Number.isNaN(Number(v)) || Number(v) < 0 ? '' : String(Math.round(Number(v))));
  const apply = () => {
    if (clean(from) !== min || clean(to) !== max) onApply(clean(from), clean(to));
  };
  const box = (label, value, setValue) => (
    <TextField
      size="small"
      type="number"
      label={label}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={apply}
      onKeyDown={(e) => e.key === 'Enter' && apply()}
      slotProps={{
        htmlInput: { min: 0, step: 50 },
        input: { startAdornment: <InputAdornment position="start">₺</InputAdornment> },
      }}
    />
  );

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>Price</Typography>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        {box('Min', from, setFrom)}
        <Typography color="text.secondary">–</Typography>
        {box('Max', to, setTo)}
      </Stack>
    </Box>
  );
}
