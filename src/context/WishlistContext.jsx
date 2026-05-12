import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const { addToast } = useToast();
    const [wishlistItems, setWishlistItems] = useState(() => {
        const localData = localStorage.getItem('wishlist');
        return localData ? JSON.parse(localData) : [];
    });

    useEffect(() => {
        localStorage.setItem('wishlist', JSON.stringify(wishlistItems));
    }, [wishlistItems]);

    const addToWishlist = (product) => {
        const exists = wishlistItems.some(
            item => item.part_no === product.part_no && item.category === product.category
        );
        if (exists) {
            addToast(`${product.size} is already in your wishlist`, 'info');
            return;
        }
        setWishlistItems(prev => [...prev, product]);
        addToast(`Added ${product.size} to wishlist`, 'success');
    };

    const removeFromWishlist = (partNo, category) => {
        setWishlistItems(prev => prev.filter(
            item => !(item.part_no === partNo && item.category === category)
        ));
    };

    const isInWishlist = (partNo, category) => {
        return wishlistItems.some(
            item => item.part_no === partNo && item.category === category
        );
    };

    const getWishlistCount = () => wishlistItems.length;

    return (
        <WishlistContext.Provider value={{
            wishlistItems,
            addToWishlist,
            removeFromWishlist,
            isInWishlist,
            getWishlistCount,
        }}>
            {children}
        </WishlistContext.Provider>
    );
};
