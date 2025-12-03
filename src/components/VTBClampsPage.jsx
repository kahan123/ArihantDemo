import React, { useState } from 'react';
import { Search, ShoppingCart, User, ArrowLeft, Heart, Check, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logoImage from '../assets/LOGO.png';
import vbandImg from '../assets/VBAND.png';

const vtbData = [
    { "part_no": "ETV M12 B06 79", "size": "EVTB-79", "price": 210.0 },
    { "part_no": "ETV M12 B06 80.4", "size": "EVTB-80.4", "price": 240.0 },
    { "part_no": "ETV M12 B06 114", "size": "EVTB-114", "price": 380.0 },
    { "part_no": "ETV M12 B06 130", "size": "EVTB-130", "price": 450.0 },
    { "part_no": "TV M03 B06 56.85", "size": "F4R00210", "price": 450.0 },
    { "part_no": "TV M03 B06 58", "size": "5H.030.01.0.PR", "price": 450.0 },
    { "part_no": "TV M03 B06 60", "size": "VTB-60", "price": 450.0 },
    { "part_no": "TV M03 B06 64.0", "size": "2527 1451 99 02", "price": 450.0 },
    { "part_no": "TV M03 B06 65", "size": "X3991900", "price": 450.0 },
    { "part_no": "TV M03 B06 68", "size": "VTB-68", "price": 450.0 },
    { "part_no": "TV M03 B06 72.4", "size": "X0806710", "price": 450.0 },
    { "part_no": "TV M03 B06 74.4", "size": "6504AAM00061N", "price": 680.0 },
    { "part_no": "TV M03 B06 75.9", "size": "DV.8.033.67.0.PR", "price": 680.0 },
    { "part_no": "TV M03 B06 78.6", "size": "VTB 78.6", "price": 1160.0 },
    { "part_no": "TV M03 B06 79", "size": "VTB 79", "price": 350.0 },
    { "part_no": "TV M03 B06 80.9", "size": "2642 4920 16 01", "price": 680.0 },
    { "part_no": "TV M03 B06 81.4", "size": "FP002000", "price": 680.0 },
    { "part_no": "TV M03 B06 87", "size": "DV0.033.79.0.PR", "price": 950.0 },
    { "part_no": "TV M03 B06 92", "size": "5H.039.06.0.PR", "price": 950.0 },
    { "part_no": "TV M03 B06 97.03", "size": "VTB 97.03", "price": 1370.0 },
    { "part_no": "TV M03 B06 97.5", "size": "DV2.W032.12.0.PR", "price": 950.0 },
    { "part_no": "TV M03 B06 102", "size": "D16.033.41.0.PR", "price": 950.0 },
    { "part_no": "TV M03 B06 104.7", "size": "XDH01300", "price": 950.0 },
    { "part_no": "TV M03 B06 106", "size": "DV2.W032.21.0.PR", "price": 1160.0 },
    { "part_no": "TV M03 B06 117", "size": "F4R03200", "price": 950.0 },
    { "part_no": "TV M03 B06 118", "size": "6502CAB00042N", "price": 950.0 },
    { "part_no": "TV M03 B06 123.2", "size": "VTB 123.2", "price": 1370.0 },
    { "part_no": "TV M03 B06 129", "size": "D16.032.32.0.PR", "price": 1160.0 },
    { "part_no": "TV M03 B10 92.2", "size": "VTB-92.2", "price": 1370.0 },
    { "part_no": "TV M03 B10 95.07", "size": "XDH00600", "price": 950.0 },
    { "part_no": "TV M03 B10 97.04", "size": "VTB-97.04", "price": 1370.0 },
    { "part_no": "TV M03 B10 103.9", "size": "ID347368", "price": 950.0 },
    { "part_no": "TV M03 B10 105", "size": "5008 4920 16 02", "price": 950.0 },
    { "part_no": "TV M03 B10 107.95", "size": "VTB-107.95", "price": 1370.0 },
    { "part_no": "TV M03 B10 108", "size": "D16.033.34.0.PR", "price": 1160.0 },
    { "part_no": "TV M03 B10 120.66", "size": "VTB-120.66", "price": 1370.0 },
    { "part_no": "TV M03 B10 120.7", "size": "XDH00500", "price": 950.0 },
    { "part_no": "TV M03 B10 122.1", "size": "6503CAB00011N", "price": 950.0 },
    { "part_no": "QTV M03 B10 87", "size": "QVTB-87", "price": 1370.0 },
    { "part_no": "QTV M03 B06 91.3", "size": "QVTB 91.3", "price": 1370.0 },
    { "part_no": "QTV M03 B10 93.5", "size": "FP00314", "price": 1160.0 },
    { "part_no": "QTV M03 B06 110", "size": "QVTB 110", "price": 1370.0 },
    { "part_no": "QTV M03 B10 121", "size": "QVTB-121", "price": 2100.0 },
    { "part_no": "QTV M03 B14 121", "size": "F0808614", "price": 2100.0 },
    { "part_no": "QTV M03 B10 132", "size": "QVTB-132", "price": 2100.0 },
    { "part_no": "QTV M03 B10 160", "size": "QVTB-160", "price": 2100.0 }
];

const VTBClampsPage = () => {
    const navigate = useNavigate();
    const [selectedProduct, setSelectedProduct] = useState(vtbData[0]);

    return (
        <div className="landing-page">
            {/* Navbar */}
            <nav className="navbar">
                <div className="logo-section" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                    <img src={logoImage} alt="Arihant Automobiles" className="logo-img" />
                    <span className="logo-text">ARIHANT<br /><span className="logo-subtext">AUTOMOBILES</span></span>
                </div>

                <div className="nav-links">
                    <a href="#" onClick={() => navigate('/')}>Home</a>
                    <a href="#" className="active">Shop Parts</a>
                    <a href="#">Services</a>
                    <a href="#">About</a>
                </div>

                <div className="nav-icons">
                    <Search className="nav-icon" />
                    <div className="cart-icon-wrapper">
                        <ShoppingCart className="nav-icon" />
                        <span className="cart-badge">0</span>
                    </div>
                    <User className="nav-icon" />
                </div>
            </nav>

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px', maxWidth: '1280px', margin: '0 auto' }}>
                <div className="categories-header" style={{ marginBottom: '2rem', padding: '0 2rem' }}>
                    <button className="nav-btn" onClick={() => navigate('/clamps')}>
                        <ArrowLeft className="arrow-icon" />
                    </button>
                </div>

                <div className="product-detail-wrapper" style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3rem',
                    padding: '0 2rem'
                }}>
                    {/* Desktop: Flex Row, Mobile: Flex Col */}
                    <div className="product-layout" style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4rem',
                        justifyContent: 'center'
                    }}>

                        {/* Left Side - Image */}
                        <div className="product-image-section" style={{
                            flex: '1',
                            minWidth: '300px',
                            maxWidth: '600px',
                            position: 'relative',
                            background: '#f9fafb',
                            borderRadius: '2rem',
                            padding: '3rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
                        }}>
                            <img
                                src={vbandImg}
                                alt="VTB Clamp"
                                style={{
                                    width: '100%',
                                    height: 'auto',
                                    objectFit: 'contain',
                                    maxHeight: '500px'
                                }}
                            />

                            {/* Size Overlay */}
                            <div style={{
                                position: 'absolute',
                                bottom: '2rem',
                                right: '2rem',
                                background: 'rgba(249, 115, 22, 0.9)', // Orange background
                                color: 'white',
                                padding: '0.5rem 1.5rem',
                                borderRadius: '1rem',
                                fontWeight: 'bold',
                                fontSize: '1.5rem',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                backdropFilter: 'blur(4px)'
                            }}>
                                {selectedProduct.size}
                            </div>
                        </div>

                        {/* Right Side - Info */}
                        <div className="product-info-section" style={{
                            flex: '1',
                            minWidth: '300px',
                            maxWidth: '500px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center'
                        }}>
                            <span style={{ color: '#F97316', fontWeight: '600', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>HEAVY DUTY CLAMPS</span>
                            <h1 style={{ fontSize: '3rem', fontWeight: 'bold', lineHeight: '1.1', marginBottom: '1rem', color: '#111827' }}>
                                V-Band T-Bolt Clamp
                            </h1>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                                <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#111827' }}>
                                    ₹{selectedProduct.price}
                                </span>
                                <span style={{
                                    background: '#ecfccb',
                                    color: '#4d7c0f',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '999px',
                                    fontSize: '0.875rem',
                                    fontWeight: '600'
                                }}>
                                    In Stock
                                </span>
                            </div>

                            <p style={{ color: '#6b7280', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                                Premium quality V-Band T-Bolt clamps designed for high-pressure and high-temperature applications.
                                Perfect for exhaust systems, turbochargers, and industrial machinery.
                                Features a self-locking mechanism and corrosion-resistant finish.
                            </p>

                            <div className="product-configuration" style={{ marginBottom: '2.5rem' }}>
                                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.75rem', color: '#374151' }}>
                                    Select Size / Part Number
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <select
                                        value={vtbData.indexOf(selectedProduct)}
                                        onChange={(e) => setSelectedProduct(vtbData[e.target.value])}
                                        style={{
                                            width: '100%',
                                            padding: '1rem',
                                            paddingRight: '3rem',
                                            borderRadius: '0.75rem',
                                            border: '2px solid #e5e7eb',
                                            fontSize: '1rem',
                                            appearance: 'none',
                                            cursor: 'pointer',
                                            backgroundColor: 'white',
                                            color: '#111827',
                                            fontWeight: '500'
                                        }}
                                    >
                                        {vtbData.map((item, index) => (
                                            <option key={index} value={index}>
                                                {item.size} - (Part: {item.part_no})
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown style={{
                                        position: 'absolute',
                                        right: '1rem',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        pointerEvents: 'none',
                                        color: '#6b7280'
                                    }} />
                                </div>
                            </div>

                            <div className="product-actions" style={{ display: 'flex', gap: '1rem' }}>
                                <button style={{
                                    flex: '1',
                                    padding: '1rem 2rem',
                                    borderRadius: '999px',
                                    background: '#F97316',
                                    color: 'white',
                                    border: 'none',
                                    fontSize: '1.125rem',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    boxShadow: '0 10px 15px -3px rgba(249, 115, 22, 0.3)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.75rem',
                                    transition: 'all 0.2s'
                                }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#ea580c'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#F97316'}
                                >
                                    <ShoppingCart size={24} />
                                    Add to Cart
                                </button>

                                <button style={{
                                    padding: '1rem',
                                    borderRadius: '50%',
                                    border: '2px solid #e5e7eb',
                                    background: 'white',
                                    cursor: 'pointer',
                                    color: '#6b7280',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.2s'
                                }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.color = '#ef4444' }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = '#6b7280' }}
                                >
                                    <Heart size={24} />
                                </button>
                            </div>

                            <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #f3f4f6', display: 'flex', gap: '2rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4b5563' }}>
                                    <div style={{ background: '#dcfce7', padding: '0.25rem', borderRadius: '50%' }}>
                                        <Check size={14} color="#16a34a" />
                                    </div>
                                    <span style={{ fontSize: '0.9rem' }}>Genuine Parts</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4b5563' }}>
                                    <div style={{ background: '#dcfce7', padding: '0.25rem', borderRadius: '50%' }}>
                                        <Check size={14} color="#16a34a" />
                                    </div>
                                    <span style={{ fontSize: '0.9rem' }}>Fast Shipping</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4b5563' }}>
                                    <div style={{ background: '#dcfce7', padding: '0.25rem', borderRadius: '50%' }}>
                                        <Check size={14} color="#16a34a" />
                                    </div>
                                    <span style={{ fontSize: '0.9rem' }}>Warranty</span>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VTBClampsPage;
