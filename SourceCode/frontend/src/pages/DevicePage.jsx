import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Alert, Box, Breadcrumbs, Button, Link, Paper, Stack, Typography } from '@mui/material';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import TabletAndroidIcon from '@mui/icons-material/TabletAndroid';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CatalogGrid from '../components/CatalogGrid';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';
import ModelSearch from '../components/ModelSearch';
import { api, query } from '../api/client';
import { deviceKind, loadDevices, setMyDevice } from '../utils/devices';
import { BLUE, NAVY } from '../theme';

/** Everything for one model: its spare parts first, then accessories made for it. */
export default function DevicePage() {
  const { id } = useParams();
  const [device, setDevice] = useState(undefined); // undefined = loading, null = not found
  const [parts, setParts] = useState(null);
  const [accessories, setAccessories] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setDevice(undefined);
    setParts(null);
    setAccessories(null);
    setError(null);
    loadDevices()
      .then((devices) => {
        const found = devices.find((d) => String(d.id) === id) ?? null;
        setDevice(found);
        if (found) setMyDevice(found);
      })
      .catch((e) => setError(e.message));
    const load = (productType, set) => api
      .get(`/api/catalog${query({ deviceId: id, productType, size: 100 })}`)
      .then((page) => set(page.content))
      .catch((e) => setError(e.message));
    load('SPARE_PART', setParts);
    load('ACCESSORY', setAccessories);
  }, [id]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (device === undefined) return <Loading />;
  if (device === null) {
    return (
      <EmptyState
        icon={SmartphoneIcon}
        title="Model not found"
        text="Pick your model from the Spare parts menu."
        action={<Button variant="outlined" component={RouterLink} to="/">Back to home</Button>}
      />
    );
  }

  const Icon = deviceKind(device) === 'Tablet' ? TabletAndroidIcon : SmartphoneIcon;

  return (
    <Stack spacing={4}>
      <Box>
        <Breadcrumbs sx={{ mb: 2 }}>
          <Link component={RouterLink} to="/" underline="hover" color="inherit">Home</Link>
          <Typography color="text.secondary">{device.series}</Typography>
          <Typography color="text.primary">{device.modelName}</Typography>
        </Breadcrumbs>

        <Paper elevation={0} sx={{
          p: { xs: 2.5, md: 3.5 }, borderRadius: 3, color: 'white',
          background: `linear-gradient(120deg, ${NAVY} 0%, ${BLUE} 100%)`,
          display: 'flex', gap: 3, alignItems: { md: 'center' }, flexDirection: { xs: 'column', md: 'row' },
        }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flex: 1 }}>
            <Box sx={{ width: 64, height: 64, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.12)',
              display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Icon sx={{ fontSize: 36 }} />
            </Box>
            <Box>
              <PageTitle title={device.modelName} sx={{ color: 'white', mb: 0 }} />
              <Typography sx={{ opacity: 0.85 }}>
                {device.modelCode ? `Model code ${device.modelCode} · ` : ''}Parts and accessories that fit this model
              </Typography>
            </Box>
          </Stack>
          <Box sx={{ width: { xs: '100%', md: 320 } }}>
            <ModelSearch label="Not your model?" dark />
          </Box>
        </Paper>
      </Box>

      <Section title="Spare parts" cards={parts} empty="No spare parts for this model yet." />
      <Section title={`Accessories for ${device.modelName}`} cards={accessories}
        empty="No accessories made for this model yet." />

      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2,
        flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography sx={{ fontWeight: 600 }}>Chargers, cables and earphones</Typography>
          <Typography variant="body2" color="text.secondary">
            They work with every Samsung model with a USB-C port.
          </Typography>
        </Box>
        <Button variant="outlined" endIcon={<ArrowForwardIcon />} component={RouterLink}
          to="/products?productType=ACCESSORY">
          All accessories
        </Button>
      </Paper>
    </Stack>
  );
}

function Section({ title, cards, empty }) {
  return (
    <Box component="section">
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>{title}</Typography>
      {cards === null ? <Loading /> : cards.length === 0
        ? <Typography color="text.secondary">{empty}</Typography>
        : <CatalogGrid cards={cards} />}
    </Box>
  );
}
