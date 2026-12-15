import { useRef } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import ProductImage from '../../components/ProductImage';

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

/** Checks a chosen file in the browser; the server checks it again. Returns an error text or null. */
export function photoProblem(file) {
  if (!PHOTO_TYPES.includes(file.type)) return 'Only JPEG, PNG or WebP photos can be uploaded.';
  if (file.size > MAX_PHOTO_BYTES) return 'The photo is too large (max 2 MB).';
  return null;
}

/**
 * Photo of a product in the admin forms: preview (or the drawing when there is no photo),
 * plus "choose" and "remove" buttons.
 */
export default function PhotoField({ previewUrl, categoryId, name, color, onPick, onRemove, busy, hint }) {
  const input = useRef(null);
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
      <Box sx={{ width: 160, borderRadius: 2, overflow: 'hidden', border: '1px solid #E1E6F0', flexShrink: 0 }}>
        <ProductImage imageUrl={previewUrl} categoryId={categoryId} name={name || 'Product photo'} color={color}
          height={120} />
      </Box>
      <Box>
        <Typography variant="subtitle2">Photo</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {hint ?? 'JPEG, PNG or WebP, max 2 MB. Without a photo the shop shows a drawing of the product type.'}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small" startIcon={<AddPhotoAlternateOutlinedIcon />} disabled={busy}
            onClick={() => input.current?.click()}>
            {previewUrl ? 'Change photo' : 'Choose photo'}
          </Button>
          {previewUrl && (
            <Button size="small" color="error" startIcon={<DeleteOutlineIcon />} disabled={busy} onClick={onRemove}>
              Remove
            </Button>
          )}
        </Stack>
        <input ref={input} type="file" accept={PHOTO_TYPES.join(',')} hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ''; // so the same file can be chosen again
            if (file) onPick(file);
          }} />
      </Box>
    </Stack>
  );
}
