import { useLocation, useNavigate } from 'react-router-dom';
import { Button, IconButton, Tooltip } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

/**
 * Heart button. Guests are sent to the login page first and come back here afterwards.
 * variant "icon" is the small round button on cards; "button" is the labelled one on the product page.
 */
export default function FavoriteButton({ productId, variant = 'icon', sx }) {
  const { isLoggedIn } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = isLoggedIn && isFavorite(productId);
  const label = saved ? 'Remove from favorites' : 'Save to favorites';

  const handleClick = (e) => {
    e.preventDefault(); // the card around the button is a link
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    toggle(productId);
  };

  const Icon = saved ? FavoriteIcon : FavoriteBorderIcon;
  if (variant === 'button') {
    return (
      <Button variant="outlined" size="large" onClick={handleClick} aria-pressed={saved}
        startIcon={<Icon sx={{ color: saved ? 'error.main' : undefined }} />} sx={sx}>
        {saved ? 'Saved' : 'Save'}
      </Button>
    );
  }
  return (
    <Tooltip title={label}>
      <IconButton onClick={handleClick} aria-label={label} aria-pressed={saved} size="small"
        sx={{ bgcolor: 'rgba(255,255,255,0.9)', boxShadow: '0 2px 6px rgba(11,31,92,0.12)',
          '&:hover': { bgcolor: 'white' }, ...sx }}>
        <Icon fontSize="small" sx={{ color: saved ? 'error.main' : 'primary.main' }} />
      </IconButton>
    </Tooltip>
  );
}
