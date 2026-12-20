
import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("voguewear_cart");
      const parsedCart = savedCart ? JSON.parse(savedCart) : [];

      // Old cart items ko unique size key dena
      return parsedCart.map((item) => ({
        ...item,
        size: item.size || "M",
        cartKey: item.cartKey || `${item.id || item._id}-${item.size || "M"}`,
        quantity: Number(item.quantity) || 1,
      }));
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("voguewear_cart", JSON.stringify(cart));
  }, [cart]);

  // Add product with selected size
  const addToCart = (product) => {
    const selectedSize = product.size || "M";
    const productId = String(product.id || product._id);
    const cartKey = `${productId}-${selectedSize}`;

    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) =>
          String(item.id || item._id) === productId &&
          (item.size || "M") === selectedSize
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          String(item.id || item._id) === productId &&
          (item.size || "M") === selectedSize
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousCart,
        {
          ...product,
          id: productId,
          size: selectedSize,
          cartKey,
          quantity: 1,
        },
      ];
    });
  };

  // Remove selected size item
  const removeFromCart = (cartKey) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => item.cartKey !== cartKey
      )
    );
  };

  // Update quantity
  const updateQuantity = (cartKey, change) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                quantity: item.quantity + change,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("voguewear_cart");
  };

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        totalItems,
        totalPrice,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
