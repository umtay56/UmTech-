import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, Paper, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import PhoneAndroidOutlinedIcon from '@mui/icons-material/PhoneAndroidOutlined';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import ModelSearch from '../components/ModelSearch';
import ProductImage from '../components/ProductImage';
import RecentlyViewed from '../components/RecentlyViewed';
import { api } from '../api/client';
import { NAVY } from '../theme';
import heroPhoto from '../assets/photos/hero-parts.jpg';
import partsPhoto from '../assets/photos/tile-parts.jpg';
import accessoriesPhoto from '../assets/photos/tile-accessories.webp';

// light lift on hover, the same as the product cards
const HOVER = {
  transition: 'box-shadow .2s, transform .2s',
  '&:hover': { boxShadow: '0 10px 28px rgba(11,31,92,0.12)', transform: 'translateY(-3px)' },
};

/** Home page: one clear task first (find my model), then two ways to browse. */
export default function HomePage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    document.title = 'UmTech | Samsung Spare Parts & Accessories';
    api.get('/api/categories').then(setCategories).catch(() => setCategories([]));
  }, []);

  const accessories = categories.filter((c) => c.productType === 'ACCESSORY');

  return (
    <Stack spacing={{ xs: 4, md: 6 }}>
      <Hero />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <PhotoTile
          photo={partsPhoto}
          position="center 40%"
          title="Spare parts"
          text="Screens, batteries, back covers and frames for every model."
          to="/products?productType=SPARE_PART"
        />
        <PhotoTile
          photo={accessoriesPhoto}
          position="center"
          title="Accessories"
          text="Chargers, charging kits, cases, screen protectors and more."
          to="/products?productType=ACCESSORY"
        />
      </Box>

      <HowItWorks />

      {accessories.length > 0 && (
        <Box component="section">
          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>Shop accessories</Typography>
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {accessories.map((c) => (
              <Card key={c.id} sx={{ borderRadius: 3, height: '100%', ...HOVER }}>
                <CardActionArea component={RouterLink} to={`/products?categoryId=${c.id}`}
                  sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
                  <ProductImage categoryId={c.id} name={c.name} height={96} />
                  <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'center', p: 1.5, flex: 1,
                    display: 'grid', placeItems: 'center' }}>
                    {c.name}
                  </Typography>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Box>
      )}

      <RecentlyViewed />

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 2, md: 4 }}
        sx={{ justifyContent: 'center', color: 'text.secondary', py: 1 }}>
        <Benefit icon={VerifiedOutlinedIcon} text="Original or quality-checked compatible parts" />
        <Benefit icon={LocalShippingOutlinedIcon} text="Shipped the same working day" />
        <Benefit icon={SupportAgentOutlinedIcon} text="Not sure it fits? Ask on the product page" />
      </Stack>
    </Stack>
  );
}

/**
 * Photo of a phone taken apart, with a navy layer on the left so the text stays readable.
 * On phones the layer covers the whole photo.
 */
function Hero() {
  return (
    <Paper elevation={0} sx={{
      position: 'relative', overflow: 'hidden', borderRadius: 4, color: 'white',
      minHeight: { xs: 380, md: 430 }, display: 'flex', alignItems: 'center',
      backgroundImage: `url(${heroPhoto})`, backgroundSize: 'cover',
      backgroundPosition: { xs: '70% center', md: 'right center' },
    }}>
      <Box aria-hidden sx={{
        position: 'absolute', inset: 0,
        background: {
          xs: 'linear-gradient(180deg, rgba(11,31,92,0.88) 0%, rgba(11,31,92,0.78) 100%)',
          md: `linear-gradient(90deg, ${NAVY} 0%, rgba(11,31,92,0.92) 38%, rgba(11,31,92,0.35) 72%, rgba(11,31,92,0.05) 100%)`,
        },
      }} />
      <Box sx={{ position: 'relative', px: { xs: 3, md: 7 }, py: { xs: 5, md: 6 }, maxWidth: 620 }}>
        <Typography variant="overline" sx={{ letterSpacing: 2, opacity: 0.85 }}>
          Samsung spare parts &amp; accessories
        </Typography>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 46 }, lineHeight: 1.15, mb: 2 }}>
          Find the right part for your Galaxy
        </Typography>
        <Typography sx={{ opacity: 0.88, mb: 4, maxWidth: 480, fontSize: { md: 17 } }}>
          Choose your model and see only what fits: screen, battery, back cover, frame and accessories.
        </Typography>
        <Box sx={{ maxWidth: 520 }}>
          <ModelSearch label="Type your model, e.g. Galaxy A54" dark />
        </Box>
      </Box>
    </Paper>
  );
}

function PhotoTile({ photo, position, title, text, to }) {
  return (
    <Card sx={{ borderRadius: 4, ...HOVER }}>
      <CardActionArea component={RouterLink} to={to}
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <Box component="img" src={photo} alt="" loading="lazy" sx={{
          width: '100%', height: { xs: 150, md: 190 }, objectFit: 'cover', objectPosition: position, display: 'block',
        }} />
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', p: { xs: 2.5, md: 3 } }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" component="h2">{title}</Typography>
            <Typography color="text.secondary">{text}</Typography>
          </Box>
          <ArrowForwardIcon color="secondary" />
        </Stack>
      </CardActionArea>
    </Card>
  );
}

const STEPS = [
  [PhoneAndroidOutlinedIcon, 'Choose your model', 'Pick your Galaxy from the menu or type its name.'],
  [ChecklistOutlinedIcon, 'Pick what you need', 'Only parts and accessories that fit your model are shown.'],
  [LocalShippingOutlinedIcon, 'Track your order', 'Follow every order and its status in "My orders".'],
];

function HowItWorks() {
  return (
    <Box component="section">
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>How it works</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        {STEPS.map(([Icon, title, text], index) => (
          <Paper key={title} variant="outlined"
            sx={{ p: 3, borderRadius: 3, display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <Box sx={{ position: 'relative', flexShrink: 0 }}>
              <Box sx={{ width: 52, height: 52, borderRadius: 3, display: 'grid', placeItems: 'center',
                bgcolor: 'rgba(10,61,156,0.08)', color: 'secondary.main' }}>
                <Icon />
              </Box>
              <Box sx={{ position: 'absolute', top: -8, right: -8, width: 22, height: 22, borderRadius: '50%',
                bgcolor: 'primary.main', color: 'white', fontSize: 12, fontWeight: 700, display: 'grid',
                placeItems: 'center' }}>
                {index + 1}
              </Box>
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, mb: 0.5 }}>{title}</Typography>
              <Typography variant="body2" color="text.secondary">{text}</Typography>
            </Box>
          </Paper>
        ))}
      </Box>
    </Box>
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
