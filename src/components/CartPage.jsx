import React, { useEffect } from 'react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import Breadcrumb from './Breadcrumb';
import { useCart } from '../context/CartContext';
import { formatPriceShort, setPageTitle } from '../utils/helpers';

const CartPage = () => {
    const navigate = useNavigate();
    const { cartItems, removeFromCart, updateQuantity, getCartTotal } = useCart();

    useEffect(() => { setPageTitle('My Garage Trunk'); }, []);

    const subtotal = getCartTotal();
    const tax = subtotal * 0.18;
    const total = subtotal + tax;

    return (
        <div className="landing-page">
            <Navbar />
            <div className="page-container">
                <Breadcrumb items={[{ label: 'Cart' }]} />

                <h1 className="section-title cart-page-title">My Garage Parts Bin</h1>

                {cartItems.length === 0 ? (
                    <div className="cart-empty-state">
                        <div className="cart-empty-icon">
                            <ShoppingBag size={64} color="#9ca3af" />
                        </div>
                        <h2 className="cart-empty-title">Your trunk is currently empty!</h2>
                        <p className="cart-empty-text">Looks like you haven't added anything yet.</p>
                        <button className="btn-primary" onClick={() => navigate('/shop')}>
                            Start Shopping <ArrowRight size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="cart-layout">
                        <div className="cart-items-section">
                            {cartItems.map((item) => (
                                <div key={`${item.part_no}-${item.category}`} className="cart-item-card">
                                    <div className="cart-item-image">
                                        {item.image ? (
                                            <img src={item.image} alt={item.size} />
                                        ) : (
                                            <ShoppingBag size={32} color="#d1d5db" />
                                        )}
                                    </div>

                                    <div className="cart-item-info">
                                        <h3 className="cart-item-name">{item.size}</h3>
                                        <p className="cart-item-part">Part: {item.part_no}</p>
                                        <p className="cart-item-category">{item.category}</p>
                                    </div>

                                    <div className="cart-item-actions">
                                        <div className="cart-quantity-controls">
                                            <button
                                                className="qty-btn"
                                                onClick={() => updateQuantity(item.part_no, item.category, item.quantity - 1)}
                                                disabled={item.quantity <= 1}
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span className="qty-value">{item.quantity}</span>
                                            <button
                                                className="qty-btn"
                                                onClick={() => updateQuantity(item.part_no, item.category, item.quantity + 1)}
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>

                                        <div className="cart-item-price-group">
                                            <span className="cart-item-total">{formatPriceShort(item.price * item.quantity)}</span>
                                            {item.quantity > 1 && (
                                                <span className="cart-item-unit">({formatPriceShort(item.price)} each)</span>
                                            )}
                                        </div>

                                        <button
                                            className="cart-remove-btn"
                                            onClick={() => removeFromCart(item.part_no, item.category)}
                                            title="Remove Item"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary-section">
                            <div className="cart-summary-card">
                                <h2 className="summary-title">Garage Diagnostics Estimate</h2>

                                <div className="cart-summary-row">
                                    <span>Subtotal</span>
                                    <span>{formatPriceShort(subtotal)}</span>
                                </div>
                                <div className="cart-summary-row">
                                    <span>GST (18%)</span>
                                    <span>{formatPriceShort(tax)}</span>
                                </div>

                                <div className="summary-divider"></div>

                                <div className="cart-summary-total">
                                    <span>Total</span>
                                    <span>{formatPriceShort(total)}</span>
                                </div>

                                <button className="checkout-btn" onClick={() => navigate('/checkout')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    Engage Clutch & Install Parts <ArrowRight size={16} />
                                </button>

                                <p className="summary-secure">🔒 Secure Checkout - SSL Encrypted</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default CartPage;
