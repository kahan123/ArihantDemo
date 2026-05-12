import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Heart, Menu, X, Sun, Moon } from 'lucide-react';
import logoImage from '../assets/LOGO.png';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import SearchOverlay from './SearchOverlay';

const Navbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
    const location = useLocation();
    const navigate = useNavigate();
    const { getCartCount } = useCart();
    const { getWishlistCount } = useWishlist();

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    const navItems = [
        { label: 'Home', path: '/' },
        { label: 'Shop Parts', path: '/shop' },
        { label: 'Services', path: '/services' },
        { label: 'About', path: '/about' },
    ];

    return (
        <>
            <div className="nav-outer">
                <nav className="navbar">
                    <div className="logo-section">
                        <Link to="/">
                            <img src={logoImage} alt="Arihant Automobiles" className="logo-img" />
                        </Link>
                    </div>

                    <div className="nav-links">
                        {navItems.map(item => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={location.pathname === item.path ? 'active' : ''}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    <div className="nav-icons">
                        <button className="mobile-menu-toggle" onClick={toggleMobileMenu} aria-label="Menu">
                            {isMobileMenuOpen ? (
                                <X className="nav-icon" />
                            ) : (
                                <Menu className="nav-icon" />
                            )}
                        </button>

                        <button className="nav-icon-btn desktop-only" onClick={() => setIsSearchOpen(true)} aria-label="Search">
                            <Search className="nav-icon" />
                        </button>

                        <button className="nav-icon-btn desktop-only" onClick={() => navigate('/wishlist')} aria-label="Wishlist" title="My Build Blueprint (Mod List)">
                            <div className="icon-badge-wrap">
                                <Heart className="nav-icon" />
                                {getWishlistCount() > 0 && <span className="nav-badge">{getWishlistCount()}</span>}
                            </div>
                        </button>

                        <button className="nav-icon-btn desktop-only" onClick={() => navigate('/cart')} aria-label="Cart" title="My Garage Trunk">
                            <div className="icon-badge-wrap">
                                <ShoppingCart className="nav-icon" />
                                {getCartCount() > 0 && <span className="nav-badge">{getCartCount()}</span>}
                            </div>
                        </button>

                        <button className="nav-icon-btn desktop-only" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle Theme">
                            {theme === 'dark' ? <Sun className="nav-icon theme-spin-hover" /> : <Moon className="nav-icon" />}
                        </button>

                        <button className="nav-icon-btn desktop-only" onClick={() => navigate('/login')} aria-label="Account">
                            <div className="nav-avatar">
                                <span>A</span>
                            </div>
                        </button>
                    </div>

                    {/* Mobile Menu */}
                    <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
                        <div className="mobile-menu-links">
                            <button className="mobile-search-btn" onClick={() => { closeMobileMenu(); setIsSearchOpen(true); }}>
                                <Search size={18} />
                                <span>Search parts...</span>
                            </button>

                            {navItems.map(item => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={closeMobileMenu}
                                    className={location.pathname === item.path ? 'active' : ''}
                                >
                                    {item.label}
                                </Link>
                            ))}

                            <div className="mobile-nav-actions">
                                <Link to="/wishlist" onClick={closeMobileMenu} className="mobile-action-btn">
                                    <Heart size={20} />
                                    <span>Mod List ({getWishlistCount()})</span>
                                </Link>
                                <Link to="/cart" onClick={closeMobileMenu} className="mobile-action-btn">
                                    <ShoppingCart size={20} />
                                    <span>My Garage ({getCartCount()})</span>
                                </Link>
                                <Link to="/login" onClick={closeMobileMenu} className="mobile-action-btn">
                                    <div className="nav-avatar small"><span>A</span></div>
                                    <span>Account</span>
                                </Link>
                                <button className="mobile-action-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={{ textAlign: 'left', width: '100%' }}>
                                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                                    <span>Theme: {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>
            </div>

            <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        </>
    );
};

export default Navbar;
