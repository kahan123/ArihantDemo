import React, { useState } from 'react';
import { Search, Cart, Gear } from 'react-bootstrap-icons';
import logoImage from '../assets/LOGO.png';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { getCartCount } = useCart();

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <div style={{width:"100%",backgroundColor:"white", boxShadow:"0px 2px 5px rgba(0, 0, 0, 0.1)"}} className="nav-outer">
            <nav className="navbar">
            <div className="logo-section">
                <Link to="/">
                    <img src={logoImage} alt="Arihant Automobiles" className="logo-img" />
                </Link>
            </div>

            <div className="nav-links">
                <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link>
                <Link to="/shop" className={location.pathname === '/shop' ? 'active' : ''}>Shop Parts</Link>
                <Link to="/services" className={location.pathname === '/services' ? 'active' : ''}>Services</Link>
                <Link to="/about" className={location.pathname === '/about' ? 'active' : ''}>About</Link>
            </div>

            <div className="nav-icons">
                <div className="mobile-menu-toggle" onClick={toggleMobileMenu}>
                    <Gear className={`nav-icon gear-icon ${isMobileMenuOpen ? 'open' : ''}`} />
                </div>

                <div className={`nav-search-wrapper desktop-only ${isSearchOpen ? 'active' : ''}`}>
                    <Search className="nav-icon" onClick={() => setIsSearchOpen(!isSearchOpen)} />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="nav-search-input"
                    />
                </div>
                <div className="cart-icon-wrapper desktop-only" onClick={() => navigate('/cart')} style={{ cursor: 'pointer' }}>
                    <Cart className="nav-icon" />
                    <span className="cart-badge">{getCartCount()}</span>
                </div>
                <div className="profile-placeholder desktop-only" onClick={() => navigate('/login')} style={{ cursor: 'pointer' }}>
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png"
                        alt="User Profile"
                        className="nav-profile-img"
                    />
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
                <div className="mobile-menu-links">
                    <div className="mobile-search-container">
                        <Search className="mobile-search-icon" />
                        <input type="text" placeholder="Search parts..." className="mobile-search-input" />
                    </div>

                    <Link to="/" onClick={closeMobileMenu} className={location.pathname === '/' ? 'active' : ''}>Home</Link>
                    <Link to="/shop" onClick={closeMobileMenu} className={location.pathname === '/shop' ? 'active' : ''}>Shop Parts</Link>
                    <Link to="/services" onClick={closeMobileMenu} className={location.pathname === '/services' ? 'active' : ''}>Services</Link>
                    <Link to="/about" onClick={closeMobileMenu} className={location.pathname === '/about' ? 'active' : ''}>About</Link>

                    <div className="mobile-nav-actions">
                        <Link to="/cart" onClick={closeMobileMenu} className="mobile-action-btn">
                            <Cart size={24} />
                            <span>Cart ({getCartCount()})</span>
                        </Link>
                        <Link to="/login" onClick={closeMobileMenu} className="mobile-action-btn">
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png"
                                alt="Profile"
                                className="mobile-profile-img"
                            />
                            <span>Profile</span>
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
        </div>
    );

};

export default Navbar;
