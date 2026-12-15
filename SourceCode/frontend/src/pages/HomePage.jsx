import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, Paper, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import ModelSearch from '../components/ModelSearch';
import ProductImage from '../components/ProductImage';
import RecentlyViewed from '../components/RecentlyViewed';
import { api } from '../api/client';
import { BLUE, NAVY } from '../theme';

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
      </Paper>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <BigTile
          pictures={[[1, 'Black'], [3, 'Blue']]}
          title="Spare parts"
          text="Screens, batteries, back covers and frames for every model."
          to="/products?productType=SPARE_PART"
        />
        <BigTile
          pictures={[[10, 'Silicone Navy'], [5, '25W White']]}
          title="Accessories"
          text="Chargers, charging kits, cases, screen protectors and more."
          to="/products?productType=ACCESSORY"
        />
      </Box>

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

// light lift on hover, the same as the product cards
const HOVER = {
  transition: 'box-shadow .2s, transform .2s',
  '&:hover': { boxShadow: '0 8px 24px rgba(11,31,92,0.10)', transform: 'translateY(-2px)' },
};

function BigTile({ pictures, title, text, to }) {
  return (
    <Card sx={{ borderRadius: 4, ...HOVER }}>
      <CardActionArea component={RouterLink} to={to}
        sx={{ p: { xs: 2.5, md: 3 }, display: 'flex', alignItems: 'center', gap: 3, justifyContent: 'flex-start' }}>
        <Box sx={{ display: 'flex', flexShrink: 0, borderRadius: 3, overflow: 'hidden' }}>
          {pictures.map(([categoryId, color]) => (
            <Box key={categoryId} sx={{ width: { xs: 64, sm: 84 } }}>
              <ProductImage categoryId={categoryId} color={color} name={title} height={110} />
            </Box>
          ))}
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
