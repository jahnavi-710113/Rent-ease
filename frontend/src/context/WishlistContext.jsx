// @ts-nocheck
/* eslint-disable */
import { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user, requireAuth } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  const getKey = (u) => (u?._id ? 'rentease_wishlist_' + u._id : null);

  useEffect(() => {
    // Always remove old global key so logged-out state never shows old items
    localStorage.removeItem('rentease_wishlist');

    if (!user) {
      setWishlist([]);
      return;
    }

    const key = getKey(user);
    try {
      const stored = key ? localStorage.getItem(key) : null;
      setWishlist(stored ? JSON.parse(stored) : []);
    } catch {
      setWishlist([]);
    }
  }, [user?._id]);

  const persist = (items) => {
    setWishlist(items);
    if (user) {
      const key = getKey(user);
      if (key) localStorage.setItem(key, JSON.stringify(items));
    }
  };

  const isWishlisted = (productId) =>
    wishlist.some((item) => item._id === productId);

  const toggleWishlist = (product) => {
    if (!user) {
      requireAuth('Please sign in or sign up to save products to your Wishlist.');
      return;
    }
    if (isWishlisted(product._id)) {
      persist(wishlist.filter((item) => item._id !== product._id));
    } else {
      persist([...wishlist, product]);
    }
  };

  const removeFromWishlist = (productId) => {
    if (!user) return;
    persist(wishlist.filter((item) => item._id !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, isWishlisted, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
