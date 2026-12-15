import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Autocomplete, InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { compareModels, compareSeries, loadDevices, setMyDevice } from '../utils/devices';

/** Type a model name or code and jump to that model's page. */
export default function ModelSearch({ label = 'Your Samsung model', dark = false, size = 'medium' }) {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    loadDevices()
      .then((list) => setDevices([...list].sort((a, b) => compareSeries(a.series, b.series) || compareModels(a, b))))
      .catch(() => setDevices([]));
  }, []);

  return (
    <Autocomplete
      options={devices}
      groupBy={(d) => d.series}
      value={null}
      blurOnSelect
      onChange={(_, device) => {
        if (!device) return;
        setMyDevice(device);
        navigate(`/devices/${device.id}`);
      }}
      getOptionLabel={(d) => d.modelName}
      filterOptions={(options, { inputValue }) => {
        const text = inputValue.trim().toLowerCase();
        return text
          ? options.filter((d) => d.modelName.toLowerCase().includes(text)
            || (d.modelCode ?? '').toLowerCase().includes(text))
          : options;
      }}
      renderOption={({ key, ...props }, d) => (
        <li key={key} {...props}>
          {d.modelName}
          {d.modelCode && <span style={{ marginLeft: 8, opacity: 0.55, fontSize: 13 }}>{d.modelCode}</span>}
        </li>
      )}
      size={size}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={label}
          sx={dark ? { '& .MuiOutlinedInput-root': { bgcolor: 'white', borderRadius: 2 } } : undefined}
          // MUI 9 passes the input wiring in params.slotProps; only add to it
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, 'aria-label': label },
            input: {
              ...params.slotProps.input,
              startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
            },
          }}
        />
      )}
    />
  );
}
