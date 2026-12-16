import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';
import { useNotify } from './NotificationContext';

const FavoritesContext = createContext(null);

/**
 * Favorites are saved in the database (favorites table), so they follow the user to every device.
 * Only the product ids are kept here, to fill the heart icons; the favorites page loads the products.
 */
export function FavoritesProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const notify = useNotify();
  const [ids, setIds] = useState(() => new Set());

  useEffect(() => {
    if (!isLoggedIn) {
      setIds(new Set());
      return;
    }
    api.get('/api/favorites/ids').then((list) => setIds(new Set(list))).catch(() => setIds(new Set()));
  }, [isLoggedIn]);

  const isFavorite = useCallback((productId) => ids.has(productId), [ids]);

  /** Adds or removes; the heart changes at once and goes back if the server says no. */
  const toggle = useCallback(async (productId) => {
    const adding = !ids.has(productId);
    const change = (add) => setIds((current) => {
      const next = new Set(current);
      if (add) next.add(productId); else next.delete(productId);
      return next;
    });
    change(adding);
    try {
      if (adding) await api.put(`/api/favorites/${productId}`);
      else await api.delete(`/api/favorites/${productId}`);
      notify(adding ? 'Saved to your favorites.' : 'Removed from your favorites.', adding ? 'success' : 'info');
    } catch (e) {
      change(!adding);
      notify(e.message, 'error');
    }
  }, [ids, notify]);

  const value = useMemo(() => ({ isFavorite, toggle, count: ids.size }), [isFavorite, toggle, ids]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
