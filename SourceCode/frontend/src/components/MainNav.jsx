import { useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, Container, Drawer, IconButton, InputAdornment, List, ListItemButton, ListItemIcon,
  ListItemText, Popover, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import TabletAndroidIcon from '@mui/icons-material/TabletAndroid';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { CATEGORY_ICONS } from './ProductImage';
import { api } from '../api/client';
import {
  compareModels, compareSeries, deviceKind, getMyDevice, loadDevices, onMyDeviceChange, setMyDevice, shortSeries,
} from '../utils/devices';

/**
 * Main navigation: two menus instead of a long category strip.
 *  - Spare parts: Phone / Tablet -> series -> model, which opens the model's page
 *  - Accessories: the accessory categories
 * Desktop shows a panel under the button; phones get a drawer with the same content.
 */
export default function MainNav() {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const barRef = useRef(null);
  const [open, setOpen] = useState(null); // 'parts' | 'accessories' | null
  const location = useLocation();

  // close the menu after navigating
  useEffect(() => setOpen(null), [location.pathname, location.search]);

  const toggle = (menu) => setOpen((current) => (current === menu ? null : menu));
  const close = () => setOpen(null);

  const panel = open === 'parts' ? <SparePartsPanel onDone={close} />
    : open === 'accessories' ? <AccessoriesPanel /> : null;

  return (
    <Box component="nav" aria-label="Main" ref={barRef}
      sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }} sx={{ alignItems: 'center', minHeight: 48 }}>
          <MenuButton label="Spare parts" active={open === 'parts'} onClick={() => toggle('parts')} />
          <MenuButton label="Accessories" active={open === 'accessories'} onClick={() => toggle('accessories')} />
          <Box sx={{ flex: 1 }} />
          <MyDeviceChip />
        </Stack>
      </Container>

      {desktop ? (
        <Popover
          open={Boolean(panel)}
          anchorEl={barRef.current}
          onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          transformOrigin={{ vertical: 'top', horizontal: 'center' }}
          slotProps={{ paper: { sx: { width: 'min(1100px, 96vw)', mt: 0.5, p: 3, borderRadius: 3 } } }}
        >
          {panel}
        </Popover>
      ) : (
        <Drawer anchor="left" open={Boolean(panel)} onClose={close}
          slotProps={{ paper: { sx: { width: 'min(360px, 92vw)', p: 2 } } }}>
          <Stack direction="row" sx={{ alignItems: 'center', mb: 1 }}>
            <Typography variant="h6" sx={{ flex: 1 }}>
              {open === 'parts' ? 'Spare parts' : 'Accessories'}
            </Typography>
            <IconButton onClick={close} aria-label="Close menu"><CloseIcon /></IconButton>
          </Stack>
          {panel}
        </Drawer>
      )}
    </Box>
  );
}

function MenuButton({ label, active, onClick }) {
  return (
    <Button
      onClick={onClick}
      endIcon={<KeyboardArrowDownIcon sx={{ transition: 'transform .2s', transform: active ? 'rotate(180deg)' : 'none' }} />}
      aria-expanded={active}
      aria-haspopup="true"
      sx={{
        color: active ? 'secondary.main' : 'text.primary',
        fontSize: 15,
        px: { xs: 1, sm: 1.5 },
        whiteSpace: 'nowrap',
        flexShrink: 0,
        borderRadius: 2,
        bgcolor: active ? 'rgba(10,61,156,0.08)' : 'transparent',
      }}
    >
      {label}
    </Button>
  );
}

/** Shortcut to the model the customer picked last. */
function MyDeviceChip() {
  const [device, setDevice] = useState(getMyDevice);
  useEffect(() => onMyDeviceChange(setDevice), []);
  if (!device) return null;
  return (
    <Chip
      icon={<SmartphoneIcon />}
      label={device.modelName.replace(/^Galaxy /, '')}
      component={RouterLink}
      to={`/devices/${device.id}`}
      clickable
      color="secondary"
      variant="outlined"
      onDelete={(e) => {
        e.preventDefault();
        setMyDevice(null);
      }}
      title="Your model: open its parts"
      sx={{ maxWidth: { xs: 140, sm: 260 }, minWidth: 0 }}
    />
  );
}

/** Phone / Tablet -> series -> model. Typing a model name skips the steps. */
function SparePartsPanel({ onDone }) {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [kind, setKind] = useState('Phone');
  const [series, setSeries] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadDevices().then(setDevices).catch(() => setDevices([]));
  }, []);

  const seriesList = useMemo(
    () => [...new Set(devices.filter((d) => deviceKind(d) === kind).map((d) => d.series))].sort(compareSeries),
    [devices, kind],
  );
  const activeSeries = series && seriesList.includes(series) ? series : seriesList[0];

  const text = search.trim().toLowerCase();
  const models = useMemo(() => {
    const list = text
      ? devices.filter((d) => d.modelName.toLowerCase().includes(text)
        || (d.modelCode ?? '').toLowerCase().includes(text))
      : devices.filter((d) => d.series === activeSeries);
    return [...list].sort(compareModels);
  }, [devices, text, activeSeries]);

  const open = (device) => {
    setMyDevice(device);
    onDone();
    navigate(`/devices/${device.id}`);
  };

  return (
    <Box>
      <TextField
        autoFocus
        fullWidth
        size="small"
        placeholder="Type your model, e.g. A54 or SM-A546"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 2 }}
        slotProps={{
          htmlInput: { 'aria-label': 'Search your model' },
          input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> },
        }}
      />

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '200px 1fr' } }}>
        {!text && (
          <Box>
            <ToggleButtonGroup
              exclusive
              fullWidth
              size="small"
              value={kind}
              onChange={(_, value) => value && (setKind(value), setSeries(null))}
              sx={{ mb: 1.5 }}
            >
              <ToggleButton value="Phone"><SmartphoneIcon fontSize="small" sx={{ mr: 0.5 }} />Phone</ToggleButton>
              <ToggleButton value="Tablet"><TabletAndroidIcon fontSize="small" sx={{ mr: 0.5 }} />Tablet</ToggleButton>
            </ToggleButtonGroup>
            {/* phones: series as chips in a row; desktop: a vertical list */}
            <Stack direction={{ xs: 'row', md: 'column' }} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
              {seriesList.map((s) => (
                <Button
                  key={s}
                  onClick={() => setSeries(s)}
                  endIcon={<ChevronRightIcon sx={{ display: { xs: 'none', md: 'inline-block' } }} />}
                  sx={{
                    justifyContent: 'space-between',
                    color: s === activeSeries ? 'secondary.main' : 'text.primary',
                    bgcolor: s === activeSeries ? 'rgba(10,61,156,0.08)' : 'transparent',
                    borderRadius: 2,
                    px: 1.5,
                  }}
                >
                  {kind === 'Tablet' ? 'Galaxy Tab' : s === 'Other' ? 'Other models' : `Galaxy ${shortSeries(s)}`}
                </Button>
              ))}
            </Stack>
          </Box>
        )}

        <Box sx={{ gridColumn: text ? '1 / -1' : 'auto' }}>
          <Typography variant="overline" color="text.secondary">
            {text ? `${models.length} matching models` : `Choose your ${kind.toLowerCase()}`}
          </Typography>
          <Box sx={{
            display: 'grid', gap: 0.5, mt: 0.5, maxHeight: { md: 340 }, overflowY: 'auto',
            gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' },
          }}>
            {models.map((d) => (
              <Button key={d.id} onClick={() => open(d)} size="small"
                sx={{ justifyContent: 'flex-start', color: 'text.primary', fontWeight: 500, textAlign: 'left' }}>
                {d.modelName.replace(/^Galaxy /, '')}
              </Button>
            ))}
            {models.length === 0 && (
              <Typography color="text.secondary" sx={{ gridColumn: '1 / -1', py: 2 }}>
                No model matches &quot;{search}&quot;.
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function AccessoriesPanel() {
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    api.get('/api/categories').then(setCategories).catch(() => setCategories([]));
  }, []);
  const accessories = categories.filter((c) => c.productType === 'ACCESSORY');

  return (
    <List
      dense
      sx={{ display: 'grid', gap: 0.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' } }}
    >
      {accessories.map((c) => {
        const Icon = CATEGORY_ICONS[c.id] ?? Inventory2OutlinedIcon;
        return (
          <ListItemButton key={c.id} component={RouterLink} to={`/products?categoryId=${c.id}`} sx={{ borderRadius: 2 }}>
            <ListItemIcon sx={{ minWidth: 40, color: 'secondary.main' }}><Icon /></ListItemIcon>
            <ListItemText primary={c.name} secondary={c.description}
              slotProps={{ secondary: { noWrap: true } }} />
          </ListItemButton>
        );
      })}
      <ListItemButton component={RouterLink} to="/products?productType=ACCESSORY" sx={{ borderRadius: 2 }}>
        <ListItemIcon sx={{ minWidth: 40, color: 'secondary.main' }}><Inventory2OutlinedIcon /></ListItemIcon>
        <ListItemText primary="All accessories" />
      </ListItemButton>
    </List>
  );
}
