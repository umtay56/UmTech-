import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert, Autocomplete, Box, Button, Chip, MenuItem, Pagination, Paper, Stack, TextField, Typography,
} from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import CatalogGrid from '../components/CatalogGrid';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';
import { api, query } from '../api/client';
import { compareModels, compareSeries, loadDevices } from '../utils/devices';

const PAGE_SIZE = 24;

/**
 * Catalog with filters. All filters live in the URL (?categoryId=&deviceId=&productType=&q=&page=),
 * so a filtered list can be bookmarked or shared, and the back button works.
 */
export default function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const categoryId = params.get('categoryId') ?? '';
  const deviceId = params.get('deviceId') ?? '';
  const q = params.get('q') ?? '';
  const productType = params.get('productType') ?? '';
  const page = Number(params.get('page') ?? 1);

  const [categories, setCategories] = useState([]);
  const [devices, setDevices] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/api/categories').then(setCategories).catch(() => {});
    loadDevices()
      .then((list) => setDevices([...list].sort((a, b) => compareSeries(a.series, b.series) || compareModels(a, b))))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setResult(null);
    setError(null);
    api
      .get(`/api/catalog${query({ categoryId, deviceId, q, productType, page: page - 1, size: PAGE_SIZE })}`)
      .then(setResult)
      .catch((e) => setError(e.message));
  }, [categoryId, deviceId, q, productType, page]);

  const category = categories.find((c) => String(c.id) === categoryId);
  const device = useMemo(() => devices.find((d) => String(d.id) === deviceId) ?? null, [devices, deviceId]);

  /** Changes one filter and goes back to page 1. */
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next);
  };

  let title = 'All products';
  if (productType === 'ACCESSORY') title = 'Accessories';
  if (productType === 'SPARE_PART') title = 'Spare parts';
  if (device) title = `Parts for ${device.modelName}`;
  else if (category) title = category.name;
  else if (q) title = `Results for "${q}"`;

  return (
    <>
      <PageTitle
        title={title}
        subtitle={result ? `${result.totalElements} item${result.totalElements === 1 ? '' : 's'}` : ' '}
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 3 }}>
        <Stack sx={{ alignItems: { md: 'center' } }} direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            select
            label="Category"
            size="small"
            value={categoryId}
            onChange={(e) => setFilter('categoryId', e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">All categories</MenuItem>
            {categories.filter((c) => !productType || c.productType === productType).map((c) => (
              <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>
            ))}
          </TextField>
          <Autocomplete
            size="small"
            sx={{ minWidth: 260, flex: 1 }}
            options={devices}
            groupBy={(d) => d.series}
            value={device}
            onChange={(_, value) => setFilter('deviceId', value ? String(value.id) : '')}
            getOptionLabel={(d) => d.modelName}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            renderInput={(p) => <TextField {...p} label="Fits my device" placeholder="Type your model" />}
          />
          {(categoryId || deviceId || q || productType) && <Button onClick={() => setParams({})}>Clear filters</Button>}
        </Stack>
        {q && <Chip label={`Search: ${q}`} onDelete={() => setFilter('q', '')} sx={{ mt: 2 }} />}
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}
      {!error && !result && <Loading />}
      {result && result.content.length === 0 && (
        <EmptyState
          icon={SearchOffIcon}
          title="No products found"
          text="Try another model, category or search word."
          action={<Button variant="outlined" onClick={() => setParams({})}>Show all products</Button>}
        />
      )}
      {result && result.content.length > 0 && (
        <>
          <CatalogGrid cards={result.content} />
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
    </>
  );
}
