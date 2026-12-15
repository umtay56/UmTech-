import { Box, Typography } from '@mui/material';

/** Page header with a photo and a navy layer, used by the "Spare parts" and "Accessories" pages. */
export default function PageBanner({ photo, position = 'center', title, subtitle }) {
  return (
    <Box sx={{
      position: 'relative', overflow: 'hidden', borderRadius: 4, mb: 3, color: 'white',
      minHeight: { xs: 120, md: 160 }, display: 'flex', alignItems: 'center',
      backgroundImage: `url(${photo})`, backgroundSize: 'cover', backgroundPosition: position,
    }}>
      <Box aria-hidden sx={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(90deg, rgba(11,31,92,0.95) 0%, rgba(11,31,92,0.75) 45%, rgba(11,31,92,0.15) 100%)',
      }} />
      <Box sx={{ position: 'relative', px: { xs: 3, md: 5 }, py: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontSize: { xs: 26, md: 34 } }}>{title}</Typography>
        {subtitle && <Typography sx={{ opacity: 0.88, mt: 0.5 }}>{subtitle}</Typography>}
      </Box>
    </Box>
  );
}
