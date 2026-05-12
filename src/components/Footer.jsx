import React, { useState } from 'react';
import { Facebook, Instagram, Twitter, MapPin, Phone, Mail, ArrowRight, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const Footer = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [email, setEmail] = useState('');

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        if (email.trim() && email.includes('@')) {
            addToast('Subscribed to newsletter successfully!', 'success');
            setEmail('');
        }
    };

    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-grid">
                    {/* Brand Section */}
                    <div className="footer-brand">
                        <h2>Arihant Auto Mobiles</h2>
                        <p>Your one-stop destination for premium auto parts and accessories. Quality you can trust, service you can rely on.</p>
                        <div className="footer-socials">
                            <a href="#" className="footer-social-icon" aria-label="Facebook"><Facebook size={18} /></a>
                            <a href="#" className="footer-social-icon" aria-label="Instagram"><Instagram size={18} /></a>
                            <a href="#" className="footer-social-icon" aria-label="Twitter"><Twitter size={18} /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-section">
                        <h3>Quick Links</h3>
                        <ul className="footer-links-list">
                            {[
                                { label: 'Shop Parts', path: '/shop' },
                                { label: 'About Us', path: '/about' },
                                { label: 'Services', path: '/services' },
                                { label: 'Cart', path: '/cart' },
                                { label: 'Wishlist', path: '/wishlist' },
                                { label: 'B2B Admin Portal', path: '/admin' }
                            ].map((item) => (
                                <li key={item.label}>
                                    <button onClick={() => navigate(item.path)} className="footer-link-btn">
                                        <ArrowRight size={14} /> {item.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="footer-section">
                        <h3>Contact Us</h3>
                        <div className="footer-contact-list">
                            <div className="footer-contact-item">
                                <MapPin size={18} className="footer-contact-icon" />
                                <span>123 Auto Market Road,<br />Kashmere Gate,<br />New Delhi, 110006</span>
                            </div>
                            <div className="footer-contact-item">
                                <Phone size={18} className="footer-contact-icon" />
                                <span>+91 98765 43210</span>
                            </div>
                            <div className="footer-contact-item">
                                <Mail size={18} className="footer-contact-icon" />
                                <span>contact@arihantauto.com</span>
                            </div>
                        </div>
                    </div>

                    {/* Newsletter */}
                    <div className="footer-section">
                        <h3>Newsletter</h3>
                        <p className="footer-newsletter-text">
                            Get the latest updates on new products and promotions.
                        </p>
                        <form className="footer-newsletter-form" onSubmit={handleNewsletterSubmit}>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="footer-newsletter-input"
                            />
                            <button type="submit" className="footer-newsletter-btn" aria-label="Subscribe">
                                <Send size={16} />
                            </button>
                        </form>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} Arihant Auto Mobiles. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
