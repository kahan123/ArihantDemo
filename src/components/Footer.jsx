import React from 'react';
import { Facebook, Instagram, Twitter, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Footer = () => {
    const navigate = useNavigate();

    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-grid">
                    {/* Brand Section */}
                    <div className="footer-brand">
                        <h2>
                            Arihant Auto Mobiles
                        </h2>
                        <p>
                            Your one-stop destination for premium auto parts and accessories. Quality you can trust, service you can rely on.
                        </p>
                        <div className="footer-socials">
                            <a href="#" className="footer-social-icon">
                                <Facebook size={20} />
                            </a>
                            <a href="#" className="footer-social-icon">
                                <Instagram size={20} />
                            </a>
                            <a href="#" className="footer-social-icon">
                                <Twitter size={20} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-section">
                        <h3>Quick Links</h3>
                        <ul className="footer-links-list">
                            {['Shop', 'About', 'Services', 'Cart'].map((item) => (
                                <li key={item}>
                                    <button
                                        onClick={() => navigate(item === 'Shop' ? '/shop' : `/${item.toLowerCase()}`)}
                                        className="footer-link-btn"
                                    >
                                        <ArrowRight size={14} /> {item}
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
                                <MapPin size={20} className="footer-contact-icon" style={{ marginTop: '0.25rem' }} />
                                <span>
                                    123 Auto Market Road,<br />
                                    Kashmere Gate,<br />
                                    New Delhi, 110006
                                </span>
                            </div>
                            <div className="footer-contact-item">
                                <Phone size={20} className="footer-contact-icon" />
                                <span>+91 98765 43210</span>
                            </div>
                            <div className="footer-contact-item">
                                <Mail size={20} className="footer-contact-icon" />
                                <span>contact@arihantauto.com</span>
                            </div>
                        </div>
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
