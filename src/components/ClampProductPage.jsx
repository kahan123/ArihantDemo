import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, User, ArrowLeft, Heart, Check, ChevronDown } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import logoImage from '../assets/LOGO.png';

// Images
import mswdcImg from '../assets/MSWDC.png';
import sltbImg from '../assets/SLTB.webp';
import sswdcImg from '../assets/SSWDC.png';
import tboltImg from '../assets/TBOLT.png';
import vbandImg from '../assets/VBAND.png';

// Data
import clampsData from '../data/clamps_data.json';

const categoryConfig = {
    'mswdc': {
        title: 'Mild Steel Worm Drive Clamps',
        image: mswdcImg,
        dataKey: 'MSWDC',
        description: 'Durable mild steel clamps for general purpose applications.'
    },
    'sltb': {
        title: 'Self Locking T-Bolt Clamps',
        image: sltbImg,
        dataKey: 'SLTB',
        description: 'High-strength self-locking clamps for vibration resistance.'
    },
    'sswd': {
        title: 'Stainless Steel Worm Drive',
        image: sswdcImg,
        dataKey: 'SSWD',
        description: 'Corrosion-resistant stainless steel clamps for marine and outdoor use.'
    },
    'tbolt': {
        title: 'T-Bolt Clamps',
        image: tboltImg,
        dataKey: 'TBOLT',
        description: 'Heavy-duty T-Bolt clamps for high-pressure connections.'
    },
    'vtb': {
        title: 'V-Band T-Bolt Clamps',
        image: vbandImg,
        dataKey: 'VTB',
        description: 'Premium V-Band clamps for exhaust systems and turbochargers.'
    }
};

const ClampProductPage = () => {
    const navigate = useNavigate();
    const { category } = useParams();
    const [selectedProduct, setSelectedProduct] = useState(null);

    const config = categoryConfig[category?.toLowerCase()];
    const products = config ? clampsData[config.dataKey] : [];

    useEffect(() => {
        if (products && products.length > 0) {
            setSelectedProduct(products[0]);
        }
    }, [category, products]);

    if (!config || !products || products.length === 0) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
                <h2>Category Not Found or No Data Available</h2>
                <button onClick={() => navigate('/clamps')} style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>Go Back</button>
            </div>
        );
    }

    if (!selectedProduct) return <div>Loading...</div>;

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

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px', maxWidth: '1280px', margin: '0 auto', alignItems: 'flex-start' }}>
                <div className="categories-header" style={{ marginBottom: '2rem', padding: '0 2rem', width: '100%', display: 'flex', justifyContent: 'flex-start' }}>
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
                                src={config.image}
                                alt={config.title}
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
                                {config.title}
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
                                {config.description}
                            </p>

                            <div className="product-configuration" style={{ marginBottom: '2.5rem' }}>
                                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.75rem', color: '#374151' }}>
                                    Select Size / Part Number
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <select
                                        value={products.indexOf(selectedProduct)}
                                        onChange={(e) => setSelectedProduct(products[e.target.value])}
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
                                        {products.map((item, index) => (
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

export default ClampProductPage;
