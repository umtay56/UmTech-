import { Box, Typography } from '@mui/material';

/** Friendly message for empty lists, with an optional action button. */
export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <Box sx={{ textAlign: 'center', py: 8, px: 2 }}>
      {Icon && <Icon sx={{ fontSize: 64, color: 'text.disabled', mb: 1 }} />}
      <Typography variant="h6" gutterBottom>{title}</Typography>
      {text && <Typography color="text.secondary" sx={{ mb: 3 }}>{text}</Typography>}
      {action}
    </Box>
  );
}
