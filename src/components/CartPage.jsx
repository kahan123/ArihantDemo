import React from 'react';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { useCart } from '../context/CartContext';

const CartPage = () => {
    const navigate = useNavigate();
    const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();

    return (
        <div className="landing-page" style={{ background: '#f8fafc', minHeight: '100vh' }}>
            <Navbar />

            <div className="cart-page-container">
                <div className="cart-header">
                    <button className="nav-btn" onClick={() => navigate('/shop')}>
                        <ArrowLeft className="arrow-icon" />
                    </button>
                    <h1 className="cart-title">Shopping Cart</h1>
                </div>

                {cartItems.length === 0 ? (
                    <div className="cart-empty-state">
                        <div className="cart-empty-icon">
                            <ShoppingBag size={64} color="#9ca3af" />
                        </div>
                        <h2 className="cart-empty-title">Your cart is empty</h2>
                        <p className="cart-empty-text">Looks like you haven't added anything to your cart yet.</p>
                        <button
                            onClick={() => navigate('/shop')}
                            className="btn-primary"
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className="cart-layout">
                        {/* Left Side: Cart Items */}
                        <div className="cart-items-section">
                            {cartItems.map((item, index) => (
                                <div key={`${item.part_no}-${item.category}`} className="cart-item-card">
                                    <div className="cart-item-image">
                                        {item.image ? (
                                            <img src={item.image} alt={item.size} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '0.25rem' }} />
                                        ) : (
                                            <ShoppingBag size={32} color="#d1d5db" />
                                        )}
                                    </div>

                                    <div className="cart-item-info">
                                        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {item.size}
                                        </h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                                                <span style={{ fontWeight: '500', color: '#374151' }}>Part:</span> {item.part_no}
                                            </p>
                                            <p style={{ color: '#6b7280', fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {item.category}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Group: Quantity, Price, Delete */}
                                    <div className="cart-item-actions">
                                        <div className="cart-quantity-controls">
                                            <button
                                                onClick={() => updateQuantity(item.part_no, item.category, item.quantity - 1)}
                                                disabled={item.quantity <= 1}
                                                style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer', color: item.quantity <= 1 ? '#d1d5db' : '#374151' }}
                                            >
                                                <Minus size={16} />
                                            </button>
                                            <span style={{ width: '2rem', textAlign: 'center', fontWeight: '600' }}>{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.part_no, item.category, item.quantity + 1)}
                                                style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: '#374151' }}
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>

                                        <div style={{ textAlign: 'right', minWidth: '80px' }}>
                                            <div style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#111827' }}>
                                                ₹{(item.price * item.quantity).toFixed(2)}
                                            </div>
                                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                                ₹{item.price}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => removeFromCart(item.part_no, item.category)}
                                            style={{ background: '#fee2e2', border: 'none', padding: '0.5rem', borderRadius: '0.5rem', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            title="Remove Item"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Right Side: Order Summary */}
                        <div className="cart-summary-section">
                            <div className="cart-summary-card">
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>Order Summary</h2>

                                <div className="cart-summary-row">
                                    <span>Subtotal</span>
                                    <span>₹{getCartTotal().toFixed(2)}</span>
                                </div>
                                <div className="cart-summary-row">
                                    <span>Tax (18%)</span>
                                    <span>₹{(getCartTotal() * 0.18).toFixed(2)}</span>
                                </div>

                                <div style={{ borderTop: '2px dashed #e5e7eb', margin: '1.5rem 0' }}></div>

                                <div className="cart-summary-total">
                                    <span>Total</span>
                                    <span>₹{(getCartTotal() * 1.18).toFixed(2)}</span>
                                </div>

                                <button
                                    className="checkout-btn"
                                    onClick={() => alert('Checkout functionality is currently under development.')}
                                >
                                    Proceed to Checkout
                                </button>

                                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#9ca3af' }}>
                                    <p>Secure Checkout - SSL Encrypted</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartPage;
