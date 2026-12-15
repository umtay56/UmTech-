import { useEffect, useState } from 'react';
import {
  Alert, Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  InputAdornment, MenuItem, Switch, TextField, Typography,
} from '@mui/material';
import Loading from '../../components/Loading';
import { api } from '../../api/client';
import { useNotify } from '../../context/NotificationContext';
import { formatPrice } from '../../utils/format';
import PhotoField, { photoProblem } from './PhotoField';

/**
 * Edit price, name, category, compatible devices and shop visibility of a product.
 * SKU and stock are not edited here: stock changes go through "Change stock" so they are logged.
 * The photo is uploaded (or removed) right away, separately from "Save changes".
 */
export default function EditProductDialog({ productId, onClose, onSaved }) {
  const notify = useNotify();
  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState(null);
  const [categories, setCategories] = useState([]);
  const [devices, setDevices] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    api.get('/api/categories').then(setCategories).catch(() => {});
    api.get('/api/devices').then(setDevices).catch(() => {});
    api.get(`/api/admin/products/${productId}`)
      .then((p) => {
        setOriginal(p);
        setForm({
          name: p.name,
          categoryId: String(p.category.id),
          price: String(p.price),
          color: p.color ?? '',
          variant: p.variant ?? '',
          description: p.description ?? '',
          imageUrl: p.imageUrl ?? '',
          active: p.active,
          devices: p.compatibleDevices,
        });
      })
      .catch((e) => setError(e.message));
  }, [productId]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const changePhoto = async (file) => {
    const problem = file ? photoProblem(file) : null;
    if (problem) {
      setError(problem);
      return;
    }
    setPhotoBusy(true);
    setError(null);
    try {
      const saved = file
        ? await api.upload(`/api/admin/products/${productId}/image`, file)
        : await api.delete(`/api/admin/products/${productId}/image`);
      setForm((f) => ({ ...f, imageUrl: saved.imageUrl ?? '' }));
      notify(file ? 'Photo uploaded.' : 'Photo removed.');
      onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setPhotoBusy(false);
    }
  };
  const priceChanged = original && form && Number(form.price) !== Number(original.price);

  const save = async () => {
    setBusy(true);
    setError(null);
    setFieldErrors({});
    try {
      const saved = await api.put(`/api/admin/products/${productId}`, {
        name: form.name.trim(),
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        color: form.color.trim() || null,
        variant: form.variant.trim() || null,
        description: form.description.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        active: form.active,
        compatibleDeviceIds: form.devices.map((d) => d.id),
      });
      notify(`${saved.name} was updated.`);
      onSaved();
      onClose();
    } catch (e) {
      setFieldErrors(e.fieldErrors);
      setError(e.message);
      setBusy(false);
    }
  };

  const fe = (key) => ({ error: Boolean(fieldErrors[key]), helperText: fieldErrors[key] });

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Edit product{original && ` · ${original.sku}`}</DialogTitle>
      <DialogContent>
        {!form ? (error ? <Alert severity="error">{error}</Alert> : <Loading />) : (
          <Box sx={{ display: 'grid', gap: 2, pt: 1, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <TextField label="Product name" required value={form.name} onChange={set('name')}
              sx={{ gridColumn: { md: '1 / -1' } }} {...fe('name')} />
            <TextField label="Price (VAT included)" required type="number" value={form.price} onChange={set('price')}
              slotProps={{
                htmlInput: { min: 0, step: '0.01' },
                input: { startAdornment: <InputAdornment position="start">₺</InputAdornment> },
              }}
              error={Boolean(fieldErrors.price)}
              helperText={fieldErrors.price
                ?? (priceChanged ? `${formatPrice(original.price)} → ${formatPrice(form.price)}` : ' ')} />
            <TextField select label="Category" required value={form.categoryId} onChange={set('categoryId')}>
              {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
            </TextField>
            <TextField label="Color" value={form.color} onChange={set('color')} />
            <TextField label="Variant" value={form.variant} onChange={set('variant')} />
            <TextField label="Description" multiline minRows={3} value={form.description} onChange={set('description')}
              sx={{ gridColumn: { md: '1 / -1' } }} {...fe('description')} />
            <Box sx={{ gridColumn: { md: '1 / -1' } }}>
              <PhotoField previewUrl={form.imageUrl} categoryId={Number(form.categoryId)} name={form.name}
                color={form.color} busy={photoBusy} onPick={changePhoto} onRemove={() => changePhoto(null)} />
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
              renderInput={(p) => <TextField {...p} label="Compatible devices" />}
            />
            <Box sx={{ gridColumn: { md: '1 / -1' } }}>
              <FormControlLabel
                control={<Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />}
                label={form.active ? 'Shown in the shop' : 'Hidden from the shop'}
              />
              <Typography variant="body2" color="text.secondary">
                Hidden products stay in past orders and in this panel, but customers cannot see or buy them.
              </Typography>
            </Box>
            {error && <Alert severity="error" sx={{ gridColumn: { md: '1 / -1' } }}>{error}</Alert>}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save}
          disabled={!form || busy || photoBusy || !form.name.trim() || form.price === '' || Number(form.price) < 0}>
          {busy ? 'Saving...' : 'Save changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
