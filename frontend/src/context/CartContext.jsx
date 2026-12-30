// @ts-nocheck
/* eslint-disable */
import { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user, requireAuth } = useAuth();
  const [cart, setCart] = useState([]);

  useEffect(() => {
    if (!user) {
      setCart([]);
    }
  }, [user?._id]);

  const addToCart = (product, tenure, monthlyRent) => {
    if (!user) {
      requireAuth('Please sign in or sign up to add items to your Cart.');
      return false;
    }
    setCart((prev) => {
      const exists = prev.find(
        (item) => item.product._id === product._id && item.tenure === tenure
      );
      if (exists) {
        return prev.map((item) =>
          item.product._id === product._id && item.tenure === tenure
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, tenure, monthlyRent, quantity: 1 }];
    });
    return true;
  };

  const removeFromCart = (productId, tenure) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product._id === productId && item.tenure === tenure)
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartTotalMonthly = cart.reduce(
    (sum, item) => sum + item.monthlyRent * item.quantity,
    0
  );
  const cartTotalDeposit = cart.reduce(
    (sum, item) => sum + item.product.securityDeposit * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        cartTotalMonthly,
        cartTotalDeposit,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
