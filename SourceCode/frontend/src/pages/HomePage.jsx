import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, Chip, Paper, Stack, Typography } from '@mui/material';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import HeadphonesOutlinedIcon from '@mui/icons-material/HeadphonesOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ModelSearch from '../components/ModelSearch';
import { CATEGORY_ICONS } from '../components/ProductImage';
import { api } from '../api/client';
import { loadDevices, setMyDevice } from '../utils/devices';
import { BLUE, NAVY } from '../theme';

const POPULAR_MODELS = ['Galaxy S26 Ultra', 'Galaxy S25', 'Galaxy S24', 'Galaxy A56', 'Galaxy A55', 'Galaxy A54',
  'Galaxy A36', 'Galaxy A16', 'Galaxy Z Flip 6'];

/** Home page: one clear task first (find my model), then two ways to browse. */
export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState([]);

  useEffect(() => {
    document.title = 'UmTech | Samsung Spare Parts & Accessories';
    api.get('/api/categories').then(setCategories).catch(() => setCategories([]));
    loadDevices()
      .then((devices) => setPopular(POPULAR_MODELS.map((name) => devices.find((d) => d.modelName === name))
        .filter(Boolean)))
      .catch(() => setPopular([]));
  }, []);

  const accessories = categories.filter((c) => c.productType === 'ACCESSORY');

  return (
    <Stack spacing={{ xs: 4, md: 6 }}>
      <Paper elevation={0} sx={{
        px: { xs: 3, md: 7 }, py: { xs: 4, md: 7 }, borderRadius: 4, color: 'white', textAlign: 'center',
        background: `radial-gradient(circle at 80% 0%, ${BLUE} 0%, ${NAVY} 65%)`,
      }}>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 28, md: 44 }, mb: 1.5 }}>
          Parts for your Samsung, in a few clicks
        </Typography>
        <Typography sx={{ opacity: 0.85, mb: 4, maxWidth: 560, mx: 'auto' }}>
          Choose your model and see only what fits: screen, battery, back cover, frame and accessories.
        </Typography>
        <Box sx={{ maxWidth: 560, mx: 'auto' }}>
          <ModelSearch label="Type your model, e.g. Galaxy A54" dark />
        </Box>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, justifyContent: 'center', mt: 2.5 }}>
          {popular.map((d) => (
            <Chip
              key={d.id}
              label={d.modelName.replace(/^Galaxy /, '')}
              component={RouterLink}
              to={`/devices/${d.id}`}
              onClick={() => setMyDevice(d)}
              clickable
              sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.12)', '&:hover': { bgcolor: 'rgba(255,255,255,0.22)' } }}
            />
          ))}
        </Stack>
      </Paper>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <BigTile
          icon={BuildOutlinedIcon}
          title="Spare parts"
          text="Screens, batteries, back covers and frames for every model."
          to="/products?productType=SPARE_PART"
        />
        <BigTile
          icon={HeadphonesOutlinedIcon}
          title="Accessories"
          text="Chargers, charging kits, cases, screen protectors and more."
          to="/products?productType=ACCESSORY"
        />
      </Box>

      {accessories.length > 0 && (
        <Box component="section">
          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>Shop accessories</Typography>
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
            {accessories.map((c) => {
              const Icon = CATEGORY_ICONS[c.id] ?? Inventory2OutlinedIcon;
              return (
                <Card key={c.id} sx={{ borderRadius: 3 }}>
                  <CardActionArea component={RouterLink} to={`/products?categoryId=${c.id}`}
                    sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Box sx={{ width: 52, height: 52, mx: 'auto', mb: 1, borderRadius: '50%', display: 'grid',
                      placeItems: 'center', bgcolor: 'rgba(10,61,156,0.08)', color: 'secondary.main' }}>
                      <Icon />
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.name}</Typography>
                  </CardActionArea>
                </Card>
              );
            })}
          </Box>
        </Box>
      )}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 2, md: 4 }}
        sx={{ justifyContent: 'center', color: 'text.secondary', py: 1 }}>
        <Benefit icon={VerifiedOutlinedIcon} text="Original or quality-checked compatible parts" />
        <Benefit icon={LocalShippingOutlinedIcon} text="Shipped the same working day" />
        <Benefit icon={SupportAgentOutlinedIcon} text="Not sure it fits? Ask on the product page" />
      </Stack>
    </Stack>
  );
}

function BigTile({ icon: Icon, title, text, to }) {
  return (
    <Card sx={{ borderRadius: 4 }}>
      <CardActionArea component={RouterLink} to={to}
        sx={{ p: { xs: 3, md: 4 }, display: 'flex', alignItems: 'center', gap: 3, justifyContent: 'flex-start' }}>
        <Box sx={{ width: 72, height: 72, borderRadius: 3, display: 'grid', placeItems: 'center', flexShrink: 0,
          bgcolor: 'rgba(10,61,156,0.08)', color: 'secondary.main' }}>
          <Icon sx={{ fontSize: 38 }} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" component="h2">{title}</Typography>
          <Typography color="text.secondary">{text}</Typography>
        </Box>
        <ArrowForwardIcon color="secondary" />
      </CardActionArea>
    </Card>
  );
}

function Benefit({ icon: Icon, text }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Icon color="secondary" fontSize="small" />
      <Typography variant="body2">{text}</Typography>
    </Stack>
  );
}
