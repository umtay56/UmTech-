import { createTheme } from '@mui/material/styles';

// Colors taken from the UmTech logo.
export const NAVY = '#0B1F5C';
export const BLUE = '#0A3D9C';

const theme = createTheme({
  palette: {
    primary: { main: NAVY },
    secondary: { main: BLUE },
    background: { default: '#F4F6FB', paper: '#FFFFFF' },
    success: { main: '#1B7F4B' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiPaper: { styleOverrides: { outlined: { borderColor: '#E1E6F0' } } },
  },
});

export default theme;
