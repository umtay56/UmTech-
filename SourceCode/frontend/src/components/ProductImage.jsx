import { useId } from 'react';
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
import ElectricalServicesIcon from '@mui/icons-material/ElectricalServices';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import { apiUrl } from '../api/client';

/** Small icons for menus and category lists. */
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
  14: SellOutlinedIcon,
};

// Color words used in option names ("Black (Alternative)", "Pink Gold", "Navy") -> paint.
// Longer names first, so "pink gold" wins over "pink" and "gold".
const COLORS = [
  ['pink gold', '#E9C3B2'], ['rose gold', '#E9C3B2'], ['graphite', '#4B5058'], ['titanium', '#A7A39B'],
  ['lavender', '#B7A8E8'], ['violet', '#9A86D6'], ['purple', '#8B6FCB'], ['navy', '#1F3A7A'],
  ['black', '#24272E'], ['white', '#F5F6F8'], ['gray', '#7A808A'], ['grey', '#7A808A'],
  ['silver', '#C8CDD5'], ['gold', '#D8B66A'], ['pink', '#F1B5C6'], ['blue', '#3D6FD6'],
  ['green', '#4F8F6B'], ['mint', '#A6DEC6'], ['beige', '#E6D8BE'], ['cream', '#EFE6D2'],
  ['red', '#D64646'], ['orange', '#EF8A3B'], ['yellow', '#F1D35A'], ['brown', '#8A5B3D'],
  ['bronze', '#B27C50'],
];

/** Finds a color word in the text; returns the fallback when there is none. */
export function paintFor(text, fallback) {
  const lower = (text ?? '').toLowerCase();
  const hit = COLORS.find(([word]) => lower.includes(word));
  return hit ? hit[1] : fallback;
}

function isLight(fill) {
  const n = parseInt(fill.slice(1), 16);
  return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 200;
}

/** Light colors need a darker outline to stay visible on the light background. */
function outlineFor(fill) {
  return isLight(fill) ? '#AEB6C6' : 'rgba(0,0,0,0.25)';
}

/**
 * Product picture. An uploaded photo is shown when there is one; otherwise a simple
 * drawing of the product type, painted in the product's color (e.g. a white back cover).
 */
export default function ProductImage({ imageUrl, categoryId, name, color, height = 160 }) {
  if (imageUrl) {
    return (
      <Box
        component="img"
        src={apiUrl(imageUrl)}
        alt={name}
        loading="lazy"
        sx={{ width: '100%', height, objectFit: 'contain', bgcolor: 'white', display: 'block' }}
      />
    );
  }
  return (
    <Box
      role="img"
      aria-label={name}
      sx={{
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(160deg, #F4F7FD 0%, #E3EAF8 100%)',
        overflow: 'hidden',
      }}
    >
      <Drawing categoryId={categoryId} text={`${color ?? ''} ${name ?? ''}`} />
    </Box>
  );
}

function Drawing({ categoryId, text }) {
  const id = useId().replace(/:/g, '');
  const lower = text.toLowerCase();
  const Shape = SHAPES[categoryId] ?? BackCover;
  return (
    <svg viewBox="0 0 200 160" width="100%" height="88%" aria-hidden="true" style={{ maxWidth: 260 }}>
      <defs>
        <linearGradient id={`${id}shine`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B5BA9" />
          <stop offset="1" stopColor="#0B1F5C" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="150" rx="58" ry="5" fill="#0B1F5C" opacity="0.08" />
      <Shape text={lower} shine={`url(#${id}shine)`} glass={`url(#${id}glass)`} />
    </svg>
  );
}

// ---------------------------------------------------------------- spare parts

function Screen({ text, shine, glass }) {
  const frame = paintFor(text, '#1E2128');
  return (
    <g>
      {/* flex cable leaving the panel */}
      <path d="M128 112 h22 v26 h-14" fill="none" stroke="#E2A23B" strokeWidth="7" strokeLinejoin="round" />
      <rect x="132" y="133" width="12" height="9" rx="1.5" fill="#B87D22" />
      <rect x="66" y="12" width="68" height="132" rx="12" fill={frame} stroke={outlineFor(frame)} />
      <rect x="70" y="16" width="60" height="124" rx="9" fill={glass} />
      <circle cx="100" cy="23" r="2.6" fill="#0A0C10" />
      <rect x="70" y="16" width="60" height="124" rx="9" fill={shine} />
    </g>
  );
}

function Battery({ shine }) {
  return (
    <g>
      <path d="M100 18 v-8 h22" fill="none" stroke="#E2A23B" strokeWidth="6" strokeLinejoin="round" />
      <rect x="118" y="4" width="14" height="10" rx="1.5" fill="#B87D22" />
      <rect x="62" y="18" width="76" height="124" rx="7" fill="#2D3139" />
      <rect x="70" y="40" width="60" height="70" rx="4" fill="#E9ECF2" />
      <rect x="76" y="48" width="34" height="5" rx="2.5" fill="#0B1F5C" />
      <rect x="76" y="59" width="46" height="3" rx="1.5" fill="#9AA3B5" />
      <rect x="76" y="66" width="40" height="3" rx="1.5" fill="#9AA3B5" />
      <rect x="76" y="73" width="44" height="3" rx="1.5" fill="#9AA3B5" />
      <path d="M100 84 l-6 12 h5 l-3 10 l10 -14 h-5 l3 -8 z" fill="#0A3D9C" />
      <rect x="62" y="18" width="76" height="124" rx="7" fill={shine} />
    </g>
  );
}

function BackCover({ text, shine }) {
  const body = paintFor(text, '#2B2F37');
  return (
    <g>
      <rect x="64" y="10" width="72" height="136" rx="14" fill={body} stroke={outlineFor(body)} />
      <rect x="72" y="18" width="26" height="46" rx="11" fill="rgba(0,0,0,0.12)" />
      {[29, 44, 58].map((cy, i) => (
        <g key={cy}>
          <circle cx="85" cy={cy - 4 + i * 2} r="7.5" fill="#1A1C22" stroke="#9AA0AA" strokeWidth="1.5" />
          <circle cx="85" cy={cy - 4 + i * 2} r="3" fill="#30436F" />
        </g>
      ))}
      <circle cx="108" cy="24" r="2.5" fill="#F7E7B4" />
      <rect x="64" y="10" width="72" height="136" rx="14" fill={shine} />
    </g>
  );
}

function Frame({ text }) {
  const metal = paintFor(text, '#B9C0CB');
  return (
    <g>
      <rect x="64" y="10" width="72" height="136" rx="14" fill="none" stroke={metal} strokeWidth="7" />
      <rect x="64" y="10" width="72" height="136" rx="14" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
      <rect x="71" y="22" width="58" height="112" rx="6" fill="#D5DAE3" />
      <rect x="78" y="34" width="24" height="30" rx="4" fill="#BCC3CF" />
      <rect x="78" y="72" width="44" height="50" rx="4" fill="#C7CDD8" />
      <circle cx="113" cy="45" r="6" fill="#BCC3CF" />
      <rect x="136" y="42" width="4" height="22" rx="2" fill={metal} />
      <rect x="136" y="70" width="4" height="12" rx="2" fill={metal} />
    </g>
  );
}

// ---------------------------------------------------------------- accessories

function Adapter({ text, shine, x = 0, y = 0, scale = 1 }) {
  const body = paintFor(text, '#F5F6F8');
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="84" y="118" width="7" height="22" rx="3.5" fill="#A9B0BC" />
      <rect x="109" y="118" width="7" height="22" rx="3.5" fill="#A9B0BC" />
      <rect x="62" y="30" width="76" height="92" rx="16" fill={body} stroke={outlineFor(body)} />
      <rect x="88" y="44" width="24" height="9" rx="4.5" fill="#20242B" />
      <text x="100" y="92" textAnchor="middle" fontSize="15" fontWeight="700"
        fill={isLight(body) ? '#0A3D9C' : '#C9D3E8'}
        fontFamily="Roboto, Arial, sans-serif">
        {text.match(/(\d+)\s?w\b/)?.[1] ? `${text.match(/(\d+)\s?w\b/)[1]}W` : 'USB-C'}
      </text>
      <rect x="62" y="30" width="76" height="92" rx="16" fill={shine} />
    </g>
  );
}

function Charger({ text, shine }) {
  return <Adapter text={text} shine={shine} y={-8} />;
}

function Cable({ text, x = 0, y = 0, scale = 1 }) {
  const wire = paintFor(text.replace(/usb-c/g, ''), '#F2F4F8');
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M48 120 C48 60, 92 40, 100 70 S150 110, 130 70 S70 30, 76 90 S140 140, 152 40"
        fill="none" stroke={outlineFor(wire)} strokeWidth="9" strokeLinecap="round" />
      <path d="M48 120 C48 60, 92 40, 100 70 S150 110, 130 70 S70 30, 76 90 S140 140, 152 40"
        fill="none" stroke={wire} strokeWidth="6.5" strokeLinecap="round" />
      <rect x="40" y="116" width="16" height="26" rx="4" fill="#DCE1EA" stroke="#9AA3B5" />
      <rect x="44" y="140" width="8" height="8" rx="2" fill="#8D96A6" />
      <rect x="144" y="16" width="16" height="26" rx="4" fill="#DCE1EA" stroke="#9AA3B5" />
      <rect x="148" y="10" width="8" height="8" rx="2" fill="#8D96A6" />
    </g>
  );
}

function PowerBank({ text, shine, x = 0, y = 0, scale = 1 }) {
  const body = paintFor(text, '#2B2F37');
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="64" y="12" width="72" height="132" rx="14" fill={body} stroke={outlineFor(body)} />
      <rect x="88" y="12" width="24" height="5" rx="2.5" fill="#15171C" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={88 + i * 8} cy="122" r="2.6" fill={i < 3 ? '#4FD18B' : '#5B6270'} />
      ))}
      <path d="M100 52 l-9 18 h8 l-4 16 l14 -22 h-8 l4 -12 z" fill="#5C8DF0" />
      <text x="100" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C9D3E8"
        fontFamily="Roboto, Arial, sans-serif">
        {text.match(/(\d+)\s?mah/)?.[1] ? `${text.match(/(\d+)\s?mah/)[1]} mAh` : ''}
      </text>
      <rect x="64" y="12" width="72" height="132" rx="14" fill={shine} />
    </g>
  );
}

function WiredEarphones({ text }) {
  const color = paintFor(text, '#F5F6F8');
  const bud = (x, flip) => (
    <g transform={`translate(${x} 28) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="0" rx="15" ry="13" fill={color} stroke={outlineFor(color)} />
      <circle cx="-4" cy="-2" r="6" fill="#8D96A6" />
      <rect x="2" y="6" width="8" height="30" rx="4" fill={color} stroke={outlineFor(color)} />
    </g>
  );
  return (
    <g>
      <path d="M62 64 C62 100, 98 96, 100 116 M138 64 C138 100, 102 96, 100 116 M100 116 L100 138"
        fill="none" stroke={outlineFor(color)} strokeWidth="5" strokeLinecap="round" />
      <path d="M62 64 C62 100, 98 96, 100 116 M138 64 C138 100, 102 96, 100 116 M100 116 L100 138"
        fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <rect x="93" y="134" width="14" height="14" rx="3" fill="#DCE1EA" stroke="#9AA3B5" />
      {bud(56, false)}
      {bud(144, true)}
    </g>
  );
}

function WirelessEarbuds({ text, shine }) {
  const color = paintFor(text, '#F5F6F8');
  const bud = (x) => (
    <g key={x}>
      <ellipse cx={x} cy="44" rx="13" ry="12" fill={color} stroke={outlineFor(color)} />
      <rect x={x - 4} y="48" width="8" height="22" rx="4" fill={color} stroke={outlineFor(color)} />
      <circle cx={x} cy="42" r="4" fill="#8D96A6" />
    </g>
  );
  return (
    <g>
      <path d="M52 92 a48 26 0 0 1 96 0 z" fill={color} stroke={outlineFor(color)} />
      <rect x="52" y="88" width="96" height="48" rx="24" fill={color} stroke={outlineFor(color)} />
      <rect x="52" y="88" width="96" height="6" fill="rgba(0,0,0,0.08)" />
      <circle cx="100" cy="114" r="3" fill="#4FD18B" />
      <rect x="52" y="88" width="96" height="48" rx="24" fill={shine} />
      {bud(84)}
      {bud(116)}
    </g>
  );
}

function PhoneCase({ text, shine }) {
  const clear = text.includes('clear');
  const rugged = text.includes('rugged') || text.includes('armor');
  const fallback = rugged ? '#2B2F37' : text.includes('silicone') ? '#1F3A7A' : '#2B2F37';
  const body = clear ? 'rgba(190,210,240,0.35)' : paintFor(text, fallback);
  return (
    <g>
      <rect x="62" y="8" width="76" height="140" rx="17" fill={body}
        stroke={clear ? '#9DB3D8' : outlineFor(body)} strokeWidth={clear ? 2 : 1} />
      {rugged && [[62, 8], [124, 8], [62, 134], [124, 134]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x - 2} y={y - 2} width="18" height="18" rx="7" fill="#15171C" opacity="0.65" />
      ))}
      <rect x="70" y="16" width="30" height="50" rx="12" fill="#E3EAF8" stroke={clear ? '#9DB3D8' : 'none'} />
      <rect x="138" y="44" width="3" height="24" rx="1.5" fill={clear ? '#9DB3D8' : body} />
      {clear && <rect x="72" y="80" width="56" height="58" rx="10" fill="none" stroke="#C3D2EC" strokeDasharray="3 4" />}
      <rect x="62" y="8" width="76" height="140" rx="17" fill={shine} />
    </g>
  );
}

function ScreenProtector({ text, glass }) {
  const film = text.includes('hydrogel') || text.includes('film');
  return (
    <g>
      <rect x="54" y="14" width="66" height="128" rx="12" fill="#1E2128" />
      <rect x="58" y="18" width="58" height="120" rx="9" fill={glass} opacity="0.9" />
      <g transform="rotate(-8 120 80)">
        <rect x="78" y="10" width="66" height="128" rx={film ? 14 : 11}
          fill={film ? 'rgba(220,235,255,0.45)' : 'rgba(200,225,255,0.55)'}
          stroke={film ? '#B9CCEA' : '#7FA3DC'} strokeWidth={film ? 1.2 : 2} />
        <path d="M92 26 L108 26 L86 70 L80 70 Z" fill="#fff" opacity="0.55" />
        <path d="M114 26 L120 26 L98 70 L95 70 Z" fill="#fff" opacity="0.45" />
        <text x="111" y="120" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0A3D9C"
          fontFamily="Roboto, Arial, sans-serif">{film ? 'FILM' : '9H'}</text>
      </g>
    </g>
  );
}

function WirelessCharger({ text, shine }) {
  const body = paintFor(text, '#2B2F37');
  if (text.includes('stand')) {
    return (
      <g>
        <path d="M70 140 h60 l-10 -18 h-40 z" fill={body} stroke={outlineFor(body)} />
        <rect x="74" y="14" width="52" height="112" rx="12" fill={body} stroke={outlineFor(body)}
          transform="rotate(-8 100 70)" />
        <circle cx="96" cy="64" r="16" fill="none" stroke="#5C8DF0" strokeWidth="3" />
        <circle cx="96" cy="64" r="8" fill="none" stroke="#5C8DF0" strokeWidth="3" />
      </g>
    );
  }
  const pads = text.includes('dual') || text.includes('3-in-1') ? [70, 130] : [100];
  return (
    <g>
      {pads.map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="112" rx={pads.length > 1 ? 32 : 52} ry={pads.length > 1 ? 14 : 20}
            fill={body} stroke={outlineFor(body)} />
          <ellipse cx={cx} cy="106" rx={pads.length > 1 ? 32 : 52} ry={pads.length > 1 ? 14 : 20}
            fill={body} stroke={outlineFor(body)} />
          <ellipse cx={cx} cy="106" rx={pads.length > 1 ? 32 : 52} ry={pads.length > 1 ? 14 : 20} fill={shine} />
          <circle cx={cx} cy="104" r="3" fill="#4FD18B" />
        </g>
      ))}
      {[18, 30, 42].map((r) => (
        <path key={r} d={`M${100 - r} ${74 - r / 3} a${r} ${r} 0 0 1 ${2 * r} 0`} fill="none"
          stroke="#5C8DF0" strokeWidth="3" strokeLinecap="round" opacity={1 - r / 70} />
      ))}
    </g>
  );
}

function CarCharger({ text, shine, x = 0, y = 0, scale = 1 }) {
  const body = paintFor(text, '#2B2F37');
  const watts = text.match(/(\d+)\s?w\b/)?.[1];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="92" y="112" width="16" height="22" rx="5" fill="#A9B0BC" />
      <rect x="86" y="96" width="5" height="12" rx="2" fill="#A9B0BC" />
      <rect x="109" y="96" width="5" height="12" rx="2" fill="#A9B0BC" />
      <path d="M78 54 h44 l-8 62 h-28 z" fill={body} stroke={outlineFor(body)} />
      <rect x="70" y="18" width="60" height="42" rx="14" fill={body} stroke={outlineFor(body)} />
      <rect x="82" y="28" width="14" height="6" rx="3" fill="#15171C" />
      <rect x="104" y="28" width="14" height="6" rx="3" fill="#15171C" />
      <text x="100" y="52" textAnchor="middle" fontSize="11" fontWeight="700"
        fill={isLight(body) ? '#0A3D9C' : '#C9D3E8'} fontFamily="Roboto, Arial, sans-serif">
        {watts ? `${watts}W` : 'CAR'}
      </text>
      <rect x="70" y="18" width="60" height="42" rx="14" fill={shine} />
    </g>
  );
}

/**
 * A kit shows what is inside, read from its name:
 * "25W + 45W Adapters" -> two adapters, "Power Bank" -> a power bank, "Car Charger" -> a car charger.
 * Every kit also has a cable, drawn behind the other items.
 */
function ChargingKit({ text, shine }) {
  const color = paintFor(text, '#F5F6F8') === '#24272E' ? 'black' : 'white';
  const watts = [...text.matchAll(/(\d+)\s?w\b/g)].map((m) => `${color} ${m[1]}w`);
  const items = [{ Item: Adapter, text: watts[0] ?? color }];
  if (text.includes('car')) items.push({ Item: CarCharger, text: watts[1] ?? watts[0] ?? color });
  else if (watts.length > 1) items.push({ Item: Adapter, text: watts[1] });
  if (text.includes('power bank')) items.push({ Item: PowerBank, text: `${color} ${text.match(/\d+\s?mah/)?.[0] ?? ''}` });

  if (items.length === 1) {
    return (
      <g>
        <Cable text="" x={40} y={22} scale={0.72} />
        <Adapter text={items[0].text} shine={shine} x={-28} y={4} scale={0.92} />
      </g>
    );
  }
  // two items side by side, each scaled around the drawing center (100, 80)
  const scale = 0.62;
  return (
    <g>
      <Cable text="" x={100 - 100 * 0.62} y={86 - 80 * 0.62} scale={0.62} />
      {items.slice(0, 2).map(({ Item, text: itemText }, i) => {
        const cx = i === 0 ? 58 : 142;
        return <Item key={i} text={itemText} shine={shine} x={cx - 100 * scale} y={76 - 80 * scale} scale={scale} />;
      })}
    </g>
  );
}

/** Galaxy SmartTag2: a long rounded tag with a key-ring hole; the 4 pack shows two black and two white. */
function SmartTag({ text, shine }) {
  const tag = (body, x, y, scale) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="72" y="18" width="56" height="120" rx="28" fill={body} stroke={outlineFor(body)} />
      <circle cx="100" cy="44" r="12" fill="#E9EEF9" stroke={outlineFor(body)} />
      <circle cx="100" cy="98" r="13" fill="none" stroke={isLight(body) ? '#C9D0DC' : '#3A3F49'} strokeWidth="2" />
      <rect x="72" y="18" width="56" height="120" rx="28" fill={shine} />
    </g>
  );
  if (text.includes('4 pack')) {
    const black = '#24272E';
    const white = '#F5F6F8';
    return (
      <g>
        {[[black, 40], [white, 80], [black, 120], [white, 160]].map(([body, cx]) =>
          tag(body, cx - 100 * 0.62, 80 - 80 * 0.62, 0.62))}
      </g>
    );
  }
  return tag(paintFor(text, '#24272E'), 0, 0, 1);
}

const SHAPES = {
  1: Screen,
  2: Battery,
  3: BackCover,
  4: Frame,
  5: Charger,
  6: Cable,
  7: PowerBank,
  8: WiredEarphones,
  9: WirelessEarbuds,
  10: PhoneCase,
  11: ScreenProtector,
  12: WirelessCharger,
  13: ChargingKit,
  14: SmartTag,
};
