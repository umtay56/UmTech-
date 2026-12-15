import { Box, Paper, Typography } from '@mui/material';
import photo from '../assets/photos/phone-earbuds.jpg';

/** Sign in / create account: the form on the left, a calm product photo on the right (desktop only). */
export default function AuthLayout({ children }) {
  return (
    <Paper variant="outlined" sx={{
      maxWidth: 920, mx: 'auto', overflow: 'hidden', borderRadius: 4,
      display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
    }}>
      <Box sx={{ p: { xs: 3, sm: 5 } }}>{children}</Box>
      <Box sx={{
        display: { xs: 'none', md: 'flex' }, position: 'relative', minHeight: 520, alignItems: 'flex-end',
        backgroundImage: `url(${photo})`, backgroundSize: 'cover', backgroundPosition: 'center 40%',
      }}>
        <Box aria-hidden sx={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, rgba(11,31,92,0) 45%, rgba(11,31,92,0.85) 100%)',
        }} />
        <Box sx={{ position: 'relative', p: 4, color: 'white' }}>
          <Typography variant="h5" component="p">Parts and accessories for your Galaxy</Typography>
          <Typography sx={{ opacity: 0.85 }}>Track your orders and ask questions about any product.</Typography>
        </Box>
      </Box>
    </Paper>
  );
}
