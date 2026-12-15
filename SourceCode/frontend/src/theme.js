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
    // Page background: a very light dot grid with two soft blue glows, drawn with CSS only.
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F4F6FB',
          backgroundImage: [
            'radial-gradient(rgba(11,31,92,0.07) 1px, transparent 1px)',
            'radial-gradient(1100px 520px at 100% -10%, rgba(10,61,156,0.10), transparent 60%)',
            'radial-gradient(900px 520px at -10% 35%, rgba(10,61,156,0.06), transparent 60%)',
          ].join(', '),
          backgroundSize: '22px 22px, auto, auto',
          backgroundAttachment: 'fixed',
        },
      },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiPaper: { styleOverrides: { outlined: { borderColor: '#E1E6F0' } } },
  },
});

export default theme;
