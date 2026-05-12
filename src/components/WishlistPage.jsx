import React, { useEffect } from 'react';
import { Heart, ShoppingCart, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import Breadcrumb from './Breadcrumb';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPriceShort, setPageTitle } from '../utils/helpers';

const WishlistPage = () => {
    const navigate = useNavigate();
    const { wishlistItems, removeFromWishlist } = useWishlist();
    const { addToCart } = useCart();

    useEffect(() => { setPageTitle('My Blueprint Mod List'); }, []);

    return (
        <div className="landing-page">
            <Navbar />
            <div className="page-container">
                <Breadcrumb items={[{ label: 'Wishlist' }]} />

                <h1 className="section-title">
                    <Heart size={28} className="title-icon" /> My Build Blueprint (Mod List)
                </h1>

                {wishlistItems.length === 0 ? (
                    <div className="cart-empty-state">
                        <div className="cart-empty-icon">
                            <Heart size={64} color="#9ca3af" />
                        </div>
                        <h2 className="cart-empty-title">Your Build Blueprint is empty!</h2>
                        <p className="cart-empty-text">Save premium performance parts to plan your next automotive build.</p>
                        <button className="btn-primary" onClick={() => navigate('/shop')}>
                            Explore Shop <ArrowRight size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="wishlist-grid">
                        {wishlistItems.map((item, i) => (
                            <div key={`${item.part_no}-${item.category}`} className="wishlist-card">
                                <div className="wishlist-card-img">
                                    {item.image ? (
                                        <img src={item.image} alt={item.size} />
                                    ) : (
                                        <ShoppingBag size={40} color="#d1d5db" />
                                    )}
                                </div>
                                <div className="wishlist-card-info">
                                    <h3>{item.size}</h3>
                                    <p className="wishlist-card-category">{item.category}</p>
                                    <p className="wishlist-card-part">Part: {item.part_no}</p>
                                    <span className="wishlist-card-price">{formatPriceShort(item.price)}</span>
                                </div>
                                <div className="wishlist-card-actions">
                                    <button
                                        className="btn-primary btn-sm"
                                        onClick={() => addToCart(item)}
                                    >
                                        <ShoppingCart size={14} /> Install Part
                                    </button>
                                    <button
                                        className="wishlist-remove-btn"
                                        onClick={() => removeFromWishlist(item.part_no, item.category)}
                                    >
                                        <Trash2 size={14} /> Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default WishlistPage;
