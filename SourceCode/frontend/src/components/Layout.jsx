import { useEffect, useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AppBar, Badge, Box, Button, Container, Divider, IconButton, InputAdornment, ListItemIcon,
  Menu, MenuItem, Stack, TextField, Toolbar, Tooltip, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import logo from '../assets/umtech-logo.png';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';
import { api } from '../api/client';
import { NAVY } from '../theme';

/** Page frame: header with search, cart and account menu, category bar, footer. */
export default function Layout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <CategoryBar />
      <Box component="main" sx={{ flex: 1, py: { xs: 2, md: 4 } }}>
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>
      <Footer />
    </Box>
  );
}

function Header() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const location = useLocation();
  const [search, setSearch] = useState('');

  // keep the box in sync when the user navigates to a search result page
  useEffect(() => {
    setSearch(location.pathname === '/products' ? params.get('q') ?? '' : '');
  }, [location.pathname, params]);

  const submit = (event) => {
    event.preventDefault();
    navigate(`/products${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`);
  };

  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #E1E6F0' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2, minHeight: { xs: 64, md: 76 }, flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
          <Box component={RouterLink} to="/" sx={{ display: 'flex', alignItems: 'center' }} aria-label="UmTech home">
            <Box component="img" src={logo} alt="UmTech Samsung spare parts" sx={{ height: { xs: 44, md: 56 } }} />
          </Box>

          <Box
            component="form"
            onSubmit={submit}
            role="search"
            // phones: search gets its own full-width row under the logo
            sx={{ flex: { xs: '1 1 100%', md: 1 }, order: { xs: 3, md: 0 }, pb: { xs: 1.5, md: 0 } }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search by part name, model or SKU (e.g. A54 battery)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{
                htmlInput: { 'aria-label': 'Search products' },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', ml: 'auto' }}>
            <CartButton />
            <AccountMenu />
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

function CartButton() {
  const { count } = useCart();
  return (
    <Tooltip title="Cart">
      <IconButton component={RouterLink} to="/cart" color="primary" aria-label={`Cart, ${count} items`}>
        <Badge badgeContent={count} color="secondary" max={99}>
          <ShoppingCartOutlinedIcon />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}

function AccountMenu() {
  const { isLoggedIn, isAdmin, profile, logout, loading } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const [anchor, setAnchor] = useState(null);

  if (loading) return null;
  if (!isLoggedIn) {
    return (
      <Button variant="contained" component={RouterLink} to="/login" startIcon={<PersonOutlineIcon />}>
        Sign in
      </Button>
    );
  }

  const go = (path) => {
    setAnchor(null);
    navigate(path);
  };
  const handleLogout = async () => {
    setAnchor(null);
    await logout();
    notify('You have signed out.', 'info');
    navigate('/');
  };

  return (
    <>
      <Button
        color="primary"
        onClick={(e) => setAnchor(e.currentTarget)}
        startIcon={<AccountCircleOutlinedIcon />}
        aria-haspopup="menu"
      >
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
          {profile.fullName.split(' ')[0]}
        </Box>
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2">{profile.fullName}</Typography>
          <Typography variant="body2" color="text.secondary">{profile.email}</Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => go('/orders')}>
          <ListItemIcon><ReceiptLongOutlinedIcon fontSize="small" /></ListItemIcon>My orders
        </MenuItem>
        <MenuItem onClick={() => go('/questions')}>
          <ListItemIcon><QuestionAnswerOutlinedIcon fontSize="small" /></ListItemIcon>My questions
        </MenuItem>
        <MenuItem onClick={() => go('/profile')}>
          <ListItemIcon><PersonOutlineIcon fontSize="small" /></ListItemIcon>Profile
        </MenuItem>
        {isAdmin && (
          <MenuItem onClick={() => go('/admin')}>
            <ListItemIcon><AdminPanelSettingsOutlinedIcon fontSize="small" /></ListItemIcon>Admin panel
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>Sign out
        </MenuItem>
      </Menu>
    </>
  );
}

function CategoryBar() {
  const [categories, setCategories] = useState([]);
  const [params] = useSearchParams();
  const location = useLocation();
  const onProducts = location.pathname === '/products';
  const activeId = onProducts ? params.get('categoryId') : null;
  const showingAll = onProducts && !activeId && !params.get('deviceId') && !params.get('q');

  useEffect(() => {
    api.get('/api/categories').then(setCategories).catch(() => setCategories([]));
  }, []);

  return (
    <Box component="nav" aria-label="Categories" sx={{ bgcolor: NAVY }}>
      <Container maxWidth="lg">
        <Stack direction="row" spacing={0.5} sx={{ overflowX: 'auto', py: 0.5, scrollbarWidth: 'none' }}>
          <CategoryLink to="/products" active={showingAll} label="All products" />
          {categories.map((c) => (
            <CategoryLink
              key={c.id}
              to={`/products?categoryId=${c.id}`}
              active={activeId === String(c.id)}
              label={c.name}
            />
          ))}
        </Stack>
      </Container>
    </Box>
  );
}

function CategoryLink({ to, label, active }) {
  return (
    <Button
      component={RouterLink}
      to={to}
      size="small"
      sx={{
        color: 'white',
        whiteSpace: 'nowrap',
        flexShrink: 0,
        opacity: active ? 1 : 0.8,
        bgcolor: active ? 'rgba(255,255,255,0.15)' : 'transparent',
        '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', opacity: 1 },
      }}
    >
      {label}
    </Button>
  );
}

function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: NAVY, color: 'rgba(255,255,255,0.85)', py: 4, mt: 4 }}>
      <Container maxWidth="lg">
        <Stack sx={{ justifyContent: 'space-between' }} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Box>
            <Typography variant="subtitle1" sx={{ color: 'white', fontWeight: 700 }}>UmTech</Typography>
            <Typography variant="body2">Original Samsung spare parts and accessories.</Typography>
          </Box>
          <Box>
            <Typography variant="body2">Prices include VAT. Payment is simulated for this demo.</Typography>
            <Typography variant="body2">&copy; {new Date().getFullYear()} UmTech</Typography>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
