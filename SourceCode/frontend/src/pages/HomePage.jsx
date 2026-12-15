import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, Paper, Stack, Typography } from '@mui/material';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import DeviceFinder from '../components/DeviceFinder';
import ProductImage from '../components/ProductImage';
import { api } from '../api/client';
import { BLUE, NAVY } from '../theme';

export default function HomePage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    document.title = 'UmTech | Samsung Spare Parts & Accessories';
    api.get('/api/categories').then(setCategories).catch(() => setCategories([]));
  }, []);

  const spareParts = categories.filter((c) => c.productType === 'SPARE_PART');
  const accessories = categories.filter((c) => c.productType === 'ACCESSORY');

  return (
    <Stack spacing={5}>
      {/* Hero puts the main task first: find parts for my phone */}
      <Paper
        elevation={0}
        sx={{ p: { xs: 3, md: 5 }, color: 'white', background: `linear-gradient(120deg, ${NAVY} 0%, ${BLUE} 100%)` }}
      >
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 28, md: 40 }, mb: 1 }}>
          Every part for your Samsung
        </Typography>
        <Typography sx={{ opacity: 0.9, mb: 3, maxWidth: 640 }}>
          Screens, batteries, back covers and frames for every model, plus chargers, cases and kits.
          Select your model to see only the parts that fit.
        </Typography>
        <Paper sx={{ p: 2 }}>
          <DeviceFinder />
        </Paper>
      </Paper>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Benefit icon={VerifiedOutlinedIcon} title="Original or compatible"
          text="Original parts show their Samsung stock code; compatible parts are marked and quality-checked." />
        <Benefit icon={LocalShippingOutlinedIcon} title="Fast shipping"
          text="Orders are prepared on the same working day." />
        <Benefit icon={SupportAgentOutlinedIcon} title="Ask before you buy"
          text="Not sure it fits? Ask a question on the product page." />
      </Stack>

      <CategorySection title="Spare parts" categories={spareParts} />
      <CategorySection title="Accessories" categories={accessories} />
    </Stack>
  );
}

function Benefit({ icon: Icon, title, text }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, flex: 1, display: 'flex', gap: 2, alignItems: 'center' }}>
      <Icon color="secondary" sx={{ fontSize: 36 }} />
      <Box>
        <Typography variant="subtitle1">{title}</Typography>
        <Typography variant="body2" color="text.secondary">{text}</Typography>
      </Box>
    </Paper>
  );
}

function CategorySection({ title, categories }) {
  if (categories.length === 0) return null;
  return (
    <Box component="section">
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>{title}</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
        {categories.map((c) => (
          <Card key={c.id}>
            <CardActionArea component={RouterLink} to={`/products?categoryId=${c.id}`} sx={{ height: '100%' }}>
              <ProductImage categoryId={c.id} name={c.name} height={110} />
              <Box sx={{ p: 1.5 }}>
                <Typography variant="subtitle1">{c.name}</Typography>
                <Typography variant="body2" color="text.secondary">{c.description}</Typography>
              </Box>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
