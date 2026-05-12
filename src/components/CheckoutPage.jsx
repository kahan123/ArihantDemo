import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, MapPin, CreditCard, Package, ChevronRight } from 'lucide-react';
import Navbar from './Navbar';
import { useCart } from '../context/CartContext';
import { formatPriceShort, setPageTitle } from '../utils/helpers';

const steps = ['Shipping', 'Payment', 'Confirmation'];

const CheckoutPage = () => {
    const navigate = useNavigate();
    const { cartItems, getCartTotal, clearCart } = useCart();
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        fullName: '', phone: '', email: '', address: '', city: '', state: '', pincode: '',
        cardName: '', cardNumber: '', expiry: '', cvv: '',
    });

    useEffect(() => { setPageTitle('Checkout'); }, []);

    const subtotal = getCartTotal();
    const tax = subtotal * 0.18;
    const total = subtotal + tax;

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const nextStep = () => {
        if (currentStep < 2) setCurrentStep(s => s + 1);
    };

    const handlePlaceOrder = () => {
        setCurrentStep(2);
        clearCart();
    };

    if (cartItems.length === 0 && currentStep < 2) {
        navigate('/cart');
        return null;
    }

    return (
        <div className="landing-page">
            <Navbar />
            <div className="page-container checkout-container">
                <button className="back-link" onClick={() => navigate(currentStep === 0 ? '/cart' : undefined)} disabled={currentStep === 2}>
                    <ArrowLeft size={18} /> {currentStep === 0 ? 'Back to Cart' : ''}
                </button>

                {/* Stepper */}
                <div className="checkout-stepper">
                    {steps.map((step, i) => (
                        <React.Fragment key={step}>
                            <div className={`stepper-step ${i <= currentStep ? 'active' : ''} ${i < currentStep ? 'completed' : ''}`}>
                                <div className="stepper-circle">
                                    {i < currentStep ? <Check size={16} /> : i + 1}
                                </div>
                                <span className="stepper-label">{step}</span>
                            </div>
                            {i < steps.length - 1 && <div className={`stepper-line ${i < currentStep ? 'active' : ''}`} />}
                        </React.Fragment>
                    ))}
                </div>

                <div className="checkout-layout">
                    <div className="checkout-form-section">
                        {/* Step 1: Shipping */}
                        {currentStep === 0 && (
                            <div className="checkout-card">
                                <h2 className="checkout-card-title"><MapPin size={20} /> Shipping Details</h2>
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label>Full Name</label>
                                        <input name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Enter your full name" />
                                    </div>
                                    <div className="form-group">
                                        <label>Phone</label>
                                        <input name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
                                    </div>
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="you@email.com" />
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Address</label>
                                        <input name="address" value={formData.address} onChange={handleChange} placeholder="Street address, building, floor" />
                                    </div>
                                    <div className="form-group">
                                        <label>City</label>
                                        <input name="city" value={formData.city} onChange={handleChange} placeholder="City" />
                                    </div>
                                    <div className="form-group">
                                        <label>State</label>
                                        <input name="state" value={formData.state} onChange={handleChange} placeholder="State" />
                                    </div>
                                    <div className="form-group">
                                        <label>Pincode</label>
                                        <input name="pincode" value={formData.pincode} onChange={handleChange} placeholder="110001" />
                                    </div>
                                </div>
                                <button className="btn-primary checkout-next-btn" onClick={nextStep}>
                                    Continue to Payment <ChevronRight size={18} />
                                </button>
                            </div>
                        )}

                        {/* Step 2: Payment */}
                        {currentStep === 1 && (
                            <div className="checkout-card">
                                <h2 className="checkout-card-title"><CreditCard size={20} /> Payment Details</h2>
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label>Name on Card</label>
                                        <input name="cardName" value={formData.cardName} onChange={handleChange} placeholder="Name on card" />
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Card Number</label>
                                        <input name="cardNumber" value={formData.cardNumber} onChange={handleChange} placeholder="XXXX XXXX XXXX XXXX" />
                                    </div>
                                    <div className="form-group">
                                        <label>Expiry</label>
                                        <input name="expiry" value={formData.expiry} onChange={handleChange} placeholder="MM/YY" />
                                    </div>
                                    <div className="form-group">
                                        <label>CVV</label>
                                        <input name="cvv" type="password" value={formData.cvv} onChange={handleChange} placeholder="***" />
                                    </div>
                                </div>
                                <p className="payment-note">This is a demo checkout. No real payment will be processed.</p>
                                <button className="btn-primary checkout-next-btn" onClick={handlePlaceOrder}>
                                    Place Order — {formatPriceShort(total)}
                                </button>
                            </div>
                        )}

                        {/* Step 3: Confirmation */}
                        {currentStep === 2 && (
                            <div className="checkout-card confirmation-card">
                                <div className="confirmation-icon">
                                    <Check size={40} />
                                </div>
                                <h2>Order Placed Successfully!</h2>
                                <p className="confirmation-order-id">Order #ARH{Date.now().toString().slice(-8)}</p>
                                <p className="confirmation-text">
                                    Thank you for your order! You'll receive a confirmation email shortly.
                                    This is a demo — no real order has been placed.
                                </p>
                                <div className="confirmation-actions">
                                    <button className="btn-primary" onClick={() => navigate('/shop')}>Continue Shopping</button>
                                    <button className="btn-secondary" onClick={() => navigate('/')}>Go Home</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Order Summary Sidebar */}
                    {currentStep < 2 && (
                        <div className="checkout-summary">
                            <div className="checkout-summary-card">
                                <h3>Order Summary</h3>
                                <div className="checkout-items-list">
                                    {cartItems.map((item, i) => (
                                        <div key={i} className="checkout-item">
                                            <span className="checkout-item-name">{item.size}</span>
                                            <span className="checkout-item-qty">x{item.quantity}</span>
                                            <span className="checkout-item-price">{formatPriceShort(item.price * item.quantity)}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="checkout-totals">
                                    <div className="checkout-total-row">
                                        <span>Subtotal</span>
                                        <span>{formatPriceShort(subtotal)}</span>
                                    </div>
                                    <div className="checkout-total-row">
                                        <span>GST (18%)</span>
                                        <span>{formatPriceShort(tax)}</span>
                                    </div>
                                    <div className="checkout-total-row total-final">
                                        <span>Total</span>
                                        <span>{formatPriceShort(total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
