import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Autocomplete, Box, Button, InputAdornment, MenuItem, Paper, Stack, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { api } from '../../api/client';
import { useNotify } from '../../context/NotificationContext';
import PhotoField, { photoProblem } from './PhotoField';

const EMPTY = {
  sku: '', name: '', categoryId: '', price: '', stockQuantity: '0',
  color: '', variant: '', description: '', devices: [], listing: null, optionName: '', photo: null,
};

/**
 * Admin tab "Add product". The backend checks the SKU is unique and records the initial stock.
 * A product can get its own listing, or join an existing one as a new option
 * (e.g. a new color of "Galaxy A54 Back Cover").
 */
export default function AddProductTab() {
  const notify = useNotify();
  const [categories, setCategories] = useState([]);
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState(false);
  const [listingSearch, setListingSearch] = useState('');
  const [listings, setListings] = useState([]);
  const [photoPreview, setPhotoPreview] = useState(null);

  // preview of the chosen photo before it is uploaded
  useEffect(() => {
    if (!form.photo) {
      setPhotoPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(form.photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.photo]);

  useEffect(() => {
    api.get('/api/categories').then(setCategories).catch(() => {});
    api.get('/api/devices').then(setDevices).catch(() => {});
  }, []);

  // search listings while the admin types (short pause so not every key press calls the API)
  useEffect(() => {
    const text = listingSearch.trim();
    if (text.length < 2) {
      setListings([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      api.get(`/api/admin/products/listings?q=${encodeURIComponent(text)}`).then(setListings).catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [listingSearch]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const category = categories.find((c) => String(c.id) === String(form.categoryId));
  const isSparePart = category?.productType === 'SPARE_PART';

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setBusy(true);
    try {
      const product = await api.post('/api/admin/products', {
        sku: form.sku.trim(),
        name: form.name.trim(),
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity),
        color: form.color.trim() || null,
        variant: form.variant.trim() || null,
        description: form.description.trim() || null,
        imageUrl: null,
        compatibleDeviceIds: form.devices.map((d) => d.id),
        groupId: form.listing?.id ?? null,
        optionName: form.listing ? form.optionName.trim() : null,
      });
      let photoFailed = null;
      if (form.photo) {
        // the product exists now; its photo is uploaded as a second step
        await api.upload(`/api/admin/products/${product.id}/image`, form.photo).catch((e) => {
          photoFailed = e.message;
        });
      }
      notify(photoFailed ? `${product.name} was added, but the photo was not: ${photoFailed}`
        : `${product.name} was added.`, photoFailed ? 'warning' : 'success');
      setCreated(product);
      setForm(EMPTY);
    } catch (e) {
      setFieldErrors(e.fieldErrors);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const fe = (key) => ({ error: Boolean(fieldErrors[key]), helperText: fieldErrors[key] });

  return (
    <Paper variant="outlined" sx={{ p: 3 }} component="form" onSubmit={submit} noValidate>
      <Typography variant="h6" component="h2" gutterBottom>New product</Typography>
      {created && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setCreated(null)}>
          {created.name} ({created.sku}) was added with {created.stockQuantity} in stock.{' '}
          <RouterLink to={`/products/${created.id}`}>View product page</RouterLink>
        </Alert>
      )}

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <TextField label="SKU (Samsung stock code or UT- code)" required value={form.sku} onChange={set('sku')}
          placeholder="e.g. GH82-31204A" {...fe('sku')} />
        <TextField select label="Category" required value={form.categoryId} onChange={set('categoryId')}
          {...fe('categoryId')}>
          {categories.map((c) => (
            <MenuItem key={c.id} value={String(c.id)}>
              {c.name} ({c.productType === 'SPARE_PART' ? 'spare part' : 'accessory'})
            </MenuItem>
          ))}
        </TextField>
        <Autocomplete
          sx={{ gridColumn: { md: '1 / -1' } }}
          options={listings}
          value={form.listing}
          filterOptions={(x) => x}
          onInputChange={(_, value) => setListingSearch(value)}
          onChange={(_, listing) => setForm({
            ...form, listing, categoryId: listing ? String(listing.categoryId) : form.categoryId,
          })}
          getOptionLabel={(l) => `${l.name} (${l.categoryName})`}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          noOptionsText={listingSearch.trim().length < 2 ? 'Type at least 2 letters' : 'No listing found'}
          renderInput={(p) => (
            <TextField {...p} label="Add to an existing listing (optional)"
              placeholder="e.g. Galaxy A54 Back Cover"
              helperText={form.listing
                ? 'The product appears as a new option of this listing.'
                : 'Leave empty to create a new listing for this product.'} />
          )}
        />
        {form.listing && (
          <TextField label="Option name" required value={form.optionName} onChange={set('optionName')}
            placeholder={form.listing.optionType === 'DEVICE' ? 'e.g. Galaxy A57' : 'e.g. Green'}
            sx={{ gridColumn: { md: '1 / -1' } }} {...fe('optionName')} />
        )}
        <TextField label="Product name" required value={form.name} onChange={set('name')}
          placeholder="e.g. Galaxy A54 Battery" sx={{ gridColumn: { md: '1 / -1' } }} {...fe('name')} />
        <TextField label="Price (VAT included)" required type="number" value={form.price} onChange={set('price')}
          slotProps={{
            htmlInput: { min: 0, step: '0.01' },
            input: { startAdornment: <InputAdornment position="start">₺</InputAdornment> },
          }}
          {...fe('price')} />
        <TextField label="Initial stock" required type="number" value={form.stockQuantity}
          onChange={set('stockQuantity')} slotProps={{ htmlInput: { min: 0 } }} {...fe('stockQuantity')} />
        <TextField label="Color (optional)" value={form.color} onChange={set('color')} />
        <TextField label="Variant (optional)" value={form.variant} onChange={set('variant')}
          placeholder="e.g. Service pack" />
        <TextField label="Description (optional)" multiline minRows={3} value={form.description}
          onChange={set('description')} sx={{ gridColumn: { md: '1 / -1' } }} {...fe('description')} />
        <Box sx={{ gridColumn: { md: '1 / -1' } }}>
          <PhotoField previewUrl={photoPreview} categoryId={Number(form.categoryId)} name={form.name}
            color={form.listing ? form.optionName : form.color}
            hint="Optional. JPEG, PNG or WebP, max 2 MB. Uploaded together with the product."
            onPick={(file) => {
              const problem = photoProblem(file);
              setError(problem);
              if (!problem) setForm({ ...form, photo: file });
            }}
            onRemove={() => setForm({ ...form, photo: null })} />
        </Box>
        <Autocomplete
          multiple
          sx={{ gridColumn: { md: '1 / -1' } }}
          options={devices}
          groupBy={(d) => d.series}
          getOptionLabel={(d) => d.modelName}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          value={form.devices}
          onChange={(_, value) => setForm({ ...form, devices: value })}
          renderInput={(p) => (
            <TextField {...p} label="Compatible devices"
              helperText={isSparePart ? 'Select every model this part fits.' : 'Leave empty for universal accessories.'} />
          )}
        />
      </Box>

      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
        <Button type="submit" variant="contained" startIcon={<AddIcon />}
          disabled={busy || !form.sku || !form.name || !form.categoryId || form.price === ''
            || (form.listing && !form.optionName.trim())}>
          {busy ? 'Saving...' : 'Add product'}
        </Button>
        <Button onClick={() => { setForm(EMPTY); setFieldErrors({}); setError(null); }} disabled={busy}>
          Clear
        </Button>
      </Stack>
    </Paper>
  );
}
