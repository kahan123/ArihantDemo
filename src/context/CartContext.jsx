import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const CartContext = createContext();

export const useCart = () => {
    return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
    const { addToast } = useToast();
    const [cartItems, setCartItems] = useState(() => {
        const localData = localStorage.getItem('cart');
        return localData ? JSON.parse(localData) : [];
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product) => {
        const existingItemIndex = cartItems.findIndex(item =>
            item.part_no === product.part_no && item.category === product.category
        );

        if (existingItemIndex !== -1) {
            addToast(`Increased quantity of ${product.size} (${product.category})`, 'success');
        } else {
            addToast(`Added ${product.size} to cart`, 'success');
        }

        setCartItems(prevItems => {
            const existingItem = prevItems.find(item =>
                item.part_no === product.part_no && item.category === product.category
            );

            if (existingItem) {
                return prevItems.map(item =>
                    (item.part_no === product.part_no && item.category === product.category)
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                return [...prevItems, { ...product, quantity: 1 }];
            }
        });
    };

    const removeFromCart = (productId, category) => {
        setCartItems(prevItems => prevItems.filter(item => !(item.part_no === productId && item.category === category)));
    };

    const updateQuantity = (productId, category, quantity) => {
        if (quantity < 1) return;
        setCartItems(prevItems =>
            prevItems.map(item =>
                (item.part_no === productId && item.category === category)
                    ? { ...item, quantity: quantity }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const getCartCount = () => {
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            getCartTotal,
            getCartCount
        }}>
            {children}
        </CartContext.Provider>
    );
};
