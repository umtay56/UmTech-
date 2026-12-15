import { Box } from '@mui/material';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import BatteryChargingFullIcon from '@mui/icons-material/BatteryChargingFull';
import FlipToBackIcon from '@mui/icons-material/FlipToBack';
import CropPortraitIcon from '@mui/icons-material/CropPortrait';
import PowerIcon from '@mui/icons-material/Power';
import CableIcon from '@mui/icons-material/Cable';
import BatteryStdIcon from '@mui/icons-material/BatteryStd';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import HeadsetIcon from '@mui/icons-material/Headset';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import WifiTetheringIcon from '@mui/icons-material/WifiTethering';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ElectricalServicesIcon from '@mui/icons-material/ElectricalServices';

// Most parts have no photo yet, so each category gets its own icon instead.
export const CATEGORY_ICONS = {
  1: SmartphoneIcon,
  2: BatteryChargingFullIcon,
  3: FlipToBackIcon,
  4: CropPortraitIcon,
  5: PowerIcon,
  6: CableIcon,
  7: BatteryStdIcon,
  8: HeadphonesIcon,
  9: HeadsetIcon,
  10: PhoneAndroidIcon,
  11: ShieldOutlinedIcon,
  12: WifiTetheringIcon,
  13: ElectricalServicesIcon,
};

export default function ProductImage({ imageUrl, categoryId, name, height = 160 }) {
  if (imageUrl) {
    return (
      <Box
        component="img"
        src={imageUrl}
        alt={name}
        sx={{ width: '100%', height, objectFit: 'contain', bgcolor: 'white' }}
      />
    );
  }
  const Icon = CATEGORY_ICONS[categoryId] ?? Inventory2OutlinedIcon;
  return (
    <Box
      role="img"
      aria-label={name}
      sx={{
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #EEF2FB 0%, #DCE4F7 100%)',
        color: 'secondary.main',
      }}
    >
      <Icon sx={{ fontSize: height * 0.45 }} />
    </Box>
  );
}
