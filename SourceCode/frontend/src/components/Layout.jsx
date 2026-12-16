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
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import logo from '../assets/umtech-logo.png';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { INFO_PAGES } from '../pages/InfoPages';
import { useNotify } from '../context/NotificationContext';
import MainNav from './MainNav';
import { NAVY } from '../theme';

/** Page frame: header with search, cart and account menu, main menu, footer. */
export default function Layout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <MainNav />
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
        <Toolbar disableGutters sx={{ gap: { xs: 2, md: 4 }, minHeight: { xs: 72, md: 104 }, flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
          <Box component={RouterLink} to="/" sx={{ display: 'flex', alignItems: 'center' }} aria-label="UmTech home">
            <Box component="img" src={logo} alt="UmTech Samsung spare parts" sx={{ height: { xs: 52, md: 80 }, display: 'block' }} />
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
              placeholder="Search by part name, model or SKU (e.g. A54 battery)"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3, bgcolor: '#F6F8FC', height: { xs: 46, md: 54 }, fontSize: { md: 16 },
                },
              }}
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

          <Stack direction="row" spacing={{ xs: 1, md: 1.5 }} sx={{ alignItems: 'center', ml: 'auto' }}>
            <FavoritesButton />
            <CartButton />
            <AccountMenu />
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

/** Heart in the header, only for signed-in users (favorites are saved per account). */
function FavoritesButton() {
  const { isLoggedIn } = useAuth();
  const { count } = useFavorites();
  if (!isLoggedIn) return null;
  return (
    <Tooltip title="My favorites">
      <IconButton component={RouterLink} to="/favorites" color="primary" aria-label={`My favorites, ${count} saved`}
        sx={{ width: { md: 52 }, height: { md: 52 } }}>
        <Badge badgeContent={count} color="secondary" max={99}>
          <FavoriteBorderIcon sx={{ fontSize: { md: 30 } }} />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}

function CartButton() {
  const { count } = useCart();
  return (
    <Tooltip title="Cart">
      <IconButton component={RouterLink} to="/cart" color="primary" aria-label={`Cart, ${count} items`}
        sx={{ width: { md: 52 }, height: { md: 52 } }}>
        <Badge badgeContent={count} color="secondary" max={99}>
          <ShoppingCartOutlinedIcon sx={{ fontSize: { md: 30 } }} />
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
      <Button variant="contained" component={RouterLink} to="/login" startIcon={<PersonOutlineIcon />}
        sx={{ height: { md: 48 }, px: { md: 3 }, fontSize: { md: 16 }, borderRadius: 3 }}>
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
        startIcon={<AccountCircleOutlinedIcon sx={{ fontSize: { md: '28px !important' } }} />}
        aria-haspopup="menu"
        sx={{ height: { md: 48 }, fontSize: { md: 16 }, borderRadius: 3 }}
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
        <MenuItem onClick={() => go('/favorites')}>
          <ListItemIcon><FavoriteBorderIcon fontSize="small" /></ListItemIcon>My favorites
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

const FOOTER_LINKS = [
  ['Shop', [
    ['Spare parts', '/products?productType=SPARE_PART'],
    ['Accessories', '/products?productType=ACCESSORY'],
    ['Charging kits', '/products?categoryId=13'],
    ['Phone cases', '/products?categoryId=10'],
  ]],
  ['Your account', [
    ['My orders', '/orders'],
    ['My favorites', '/favorites'],
    ['My questions', '/questions'],
    ['Profile', '/profile'],
    ['Cart', '/cart'],
  ]],
  ['Help', INFO_PAGES],
];

function Footer() {
  const link = { color: 'rgba(255,255,255,0.85)', textDecoration: 'none', '&:hover': { color: 'white' } };
  return (
    <Box component="footer" sx={{ bgcolor: NAVY, color: 'rgba(255,255,255,0.85)', pt: 5, pb: 3, mt: 6 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)', md: '2fr 1fr 1fr 1fr 1.4fr' } }}>
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
            <Typography variant="h6" sx={{ color: 'white', fontWeight: 700 }}>UmTech</Typography>
            <Typography variant="body2" sx={{ mt: 1, maxWidth: 320 }}>
              Spare parts and accessories for Samsung Galaxy phones and tablets. Choose your model and
              see only what fits.
            </Typography>
          </Box>
          {FOOTER_LINKS.map(([title, links]) => (
            <Box key={title}>
              <Typography variant="subtitle2" sx={{ color: 'white', mb: 1.5 }}>{title}</Typography>
              <Stack spacing={1}>
                {links.map(([label, to]) => (
                  <Typography key={to} component={RouterLink} to={to} variant="body2" sx={link}>{label}</Typography>
                ))}
              </Stack>
            </Box>
          ))}
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
            <Typography variant="subtitle2" sx={{ color: 'white', mb: 1.5 }}>Good to know</Typography>
            <Stack spacing={1}>
              <Typography variant="body2">Prices include VAT.</Typography>
              <Typography variant="body2">Payment is simulated for this demo; no card data is asked or stored.</Typography>
              <Typography variant="body2">Questions about a part? Ask on its product page.</Typography>
            </Stack>
          </Box>
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)', my: 3 }} />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} sx={{ justifyContent: 'space-between' }}>
          <Typography variant="caption">&copy; {new Date().getFullYear()} UmTech</Typography>
          <Typography variant="caption" sx={{ opacity: 0.75, maxWidth: 640 }}>
            Samsung and Galaxy are trademarks of Samsung Electronics Co., Ltd. UmTech is an independent shop
            and is not affiliated with or endorsed by Samsung.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
