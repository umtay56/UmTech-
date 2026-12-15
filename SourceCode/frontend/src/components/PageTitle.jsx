import { useEffect } from 'react';
import { Box, Typography } from '@mui/material';

/** Page heading that also sets the browser tab title. */
export default function PageTitle({ title, subtitle, action, sx }) {
  useEffect(() => {
    document.title = `${title} | UmTech`;
  }, [title]);

  return (
    <Box sx={{ display: 'flex', alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2,
      flexDirection: { xs: 'column', sm: 'row' }, mb: 3, ...sx }}>
      <Box>
        <Typography variant="h4" component="h1">{title}</Typography>
        {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
      </Box>
      {action}
    </Box>
  );
}
