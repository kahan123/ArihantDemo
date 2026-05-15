import React, { useState, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import ShopPage from './components/ShopPage';
import CategoryPage from './components/CategoryPage';
import ProductPage from './components/ProductPage';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import WishlistPage from './components/WishlistPage';
import AboutPage from './components/AboutPage';
import ServicesPage from './components/ServicesPage';
import LoginSignupPage from './components/LoginSignupPage';
import AdminDashboard from './components/AdminDashboard';
import NotFoundPage from './components/NotFoundPage';
import ScrollToTop from './components/ScrollToTop';
import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
function App() {
    const [isLoading, setIsLoading] = useState(true);
    const [fadeAway, setFadeAway] = useState(false);
    const [isAppMounted, setIsAppMounted] = useState(false);

    useEffect(() => {
        // Preload essential assets from the public directory
        const publicAssets = [
            '/favicon.png',
            '/LOGO.png',
            '/back.png',
            '/BASE.png',
            '/filter1.png',
            '/filter2.png',
            '/filter3.png',
            '/gear1.png',
            '/gear2.png',
            '/gear3.png',
            '/somePart1.png',
            '/somePart2.png',
            '/wires.png',
            '/wires1.png',
        ];

        const preloadImage = (src) => {
            return new Promise((resolve) => {
                const img = new Image();
                img.src = src;
                img.onload = resolve;
                img.onerror = resolve; // Continue even if an asset fails to load
            });
        };

        const startTime = Date.now();
        const minimumLoadingTime = 2000; // Slightly increased for a more premium feel

        Promise.all(publicAssets.map(preloadImage)).then(() => {
            const elapsedTime = Date.now() - startTime;
            const remainingTime = Math.max(0, minimumLoadingTime - elapsedTime);

            setTimeout(() => {
                setFadeAway(true);
                setIsAppMounted(true);
                setTimeout(() => {
                    setIsLoading(false);
                }, 800);
            }, remainingTime);
        });
    }, []);

    return (
        <>
            {isLoading && (
                <div className={`car-loading-overlay ${fadeAway ? 'fade-out' : ''}`}>
                    <div className="alloy-wheel-spinner-container">
                        {/* Brake Caliper Fixed behind wheel */}
                        <svg className="caliper-fixed" viewBox="0 0 100 100">
                            <path d="M 16 35 A 38 38 0 0 1 35 16" fill="none" stroke="#DC2626" strokeWidth="8" strokeLinecap="round" />
                        </svg>

                        {/* Spinning Alloy Wheel Rim & Spokes */}
                        <svg className="wheel-rim-spin" viewBox="0 0 100 100">
                            {/* Outer Tire */}
                            <circle cx="50" cy="50" r="46" stroke="#1e293b" strokeWidth="6" fill="none" />
                            {/* Rim Lip */}
                            <circle cx="50" cy="50" r="41" stroke="var(--primary)" strokeWidth="3" fill="none" />
                            {/* Hubcap cap */}
                            <circle cx="50" cy="50" r="9" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
                            {/* Detailed Alloy Spokes */}
                            <line x1="50" y1="9" x2="50" y2="91" stroke="#94a3b8" strokeWidth="4" />
                            <line x1="9" y1="50" x2="91" y2="50" stroke="#94a3b8" strokeWidth="4" />
                            <line x1="21" y1="21" x2="79" y2="79" stroke="#94a3b8" strokeWidth="4" />
                            <line x1="21" y1="79" x2="79" y2="21" stroke="#94a3b8" strokeWidth="4" />
                            {/* Highlighted trim circle */}
                            <circle cx="50" cy="50" r="24" stroke="var(--primary)" strokeWidth="1.5" fill="none" opacity="0.6" />
                        </svg>
                    </div>

                    <h1 className="loading-title">
                        Arihant <span style={{ color: 'var(--primary)' }}>AutoMobiles</span>
                    </h1>
                    <p className="loading-subtitle">
                        Mounting Drivetrain Systems...
                    </p>
                </div>
            )}

            {isAppMounted && (
                <BrowserRouter>
                    <ToastProvider>
                        <CartProvider>
                            <WishlistProvider>
                                <ScrollToTop />
                                <Routes>
                                    <Route path="/" element={<LandingPage />} />
                                    <Route path="/shop" element={<ShopPage />} />
                                    <Route path="/cart" element={<CartPage />} />
                                    <Route path="/checkout" element={<CheckoutPage />} />
                                    <Route path="/wishlist" element={<WishlistPage />} />
                                    <Route path="/about" element={<AboutPage />} />
                                    <Route path="/services" element={<ServicesPage />} />
                                    <Route path="/login" element={<LoginSignupPage />} />
                                    <Route path="/admin" element={<AdminDashboard />} />

                                    {/* Dynamic category & product routes — replaces 10 hardcoded routes */}
                                    <Route path="/:parent" element={<CategoryPage />} />
                                    <Route path="/:parent/:category" element={<ProductPage />} />

                                    {/* 404 */}
                                    <Route path="/404" element={<NotFoundPage />} />
                                    <Route path="*" element={<NotFoundPage />} />
                                </Routes>
                            </WishlistProvider>
                        </CartProvider>
                    </ToastProvider>
                </BrowserRouter>
            )}
        </>
    );
}

export default App;
