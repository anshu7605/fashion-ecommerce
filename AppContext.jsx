/* eslint-disable react-refresh/only-export-components -- provider + colocated context hooks */
import React, { createContext, useContext, useState } from "react";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const addToCart = (product) => setCart([...cart, product]);

  const toggleWishlist = (product) => {
    const exists = wishlist.find((item) => item.id === product.id);
    if (exists) {
      setWishlist(wishlist.filter((item) => item.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  return (
    <AppContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        toggleWishlist,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// Hooks
export const useCart = () => useContext(AppContext);
export const useWishlist = () => useContext(AppContext);