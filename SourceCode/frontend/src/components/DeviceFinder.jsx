import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Autocomplete, Button, MenuItem, Stack, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { api } from '../api/client';

/** "Find your device": pick the series, then the model, then show the parts that fit it. */
export default function DeviceFinder({ dense = false }) {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [series, setSeries] = useState('');
  const [device, setDevice] = useState(null);

  useEffect(() => {
    api.get('/api/devices').then(setDevices).catch(() => setDevices([]));
  }, []);

  const seriesList = useMemo(() => [...new Set(devices.map((d) => d.series))].sort(), [devices]);
  const options = useMemo(
    () => (series ? devices.filter((d) => d.series === series) : devices),
    [devices, series],
  );

  const show = () => device && navigate(`/products?deviceId=${device.id}`);

  return (
    <Stack direction={dense ? 'column' : { xs: 'column', md: 'row' }} spacing={1.5}>
      <TextField
        select
        label="Series"
        value={series}
        onChange={(e) => {
          setSeries(e.target.value);
          setDevice(null);
        }}
        sx={{ minWidth: 170 }}
        size={dense ? 'small' : 'medium'}
      >
        <MenuItem value="">All series</MenuItem>
        {seriesList.map((s) => (
          <MenuItem key={s} value={s}>{s}</MenuItem>
        ))}
      </TextField>
      <Autocomplete
        sx={{ flex: 1, minWidth: 220 }}
        options={options}
        value={device}
        onChange={(_, value) => setDevice(value)}
        getOptionLabel={(d) => (d.modelCode ? `${d.modelName} (${d.modelCode})` : d.modelName)}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        size={dense ? 'small' : 'medium'}
        renderInput={(params) => <TextField {...params} label="Your Samsung model" placeholder="e.g. Galaxy A54" />}
      />
      <Button
        variant="contained"
        color="secondary"
        size="large"
        startIcon={<SearchIcon />}
        onClick={show}
        disabled={!device}
        sx={{ px: 3 }}
      >
        Show parts
      </Button>
    </Stack>
  );
}
