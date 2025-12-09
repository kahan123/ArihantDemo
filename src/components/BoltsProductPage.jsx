import React, { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Check, ChevronDown, ShoppingCart } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from './Navbar';
import boltsImg from '../assets/category_bolts.png';
import boltsData from '../data/bolts_data.json';
import { useCart } from '../context/CartContext';

const categoryConfig = {
    'hex': {
        title: 'Hex Head Bolts',
        image: boltsImg,
        dataKey: 'HEX',
        description: 'Standard hex head bolts for general construction and automotive use.'
    },
    'allen': {
        title: 'Allen (Socket) Bolts',
        image: boltsImg,
        dataKey: 'ALLEN',
        description: 'High-strength socket head cap screws for precision applications.'
    },
    'flange': {
        title: 'Flange Bolts',
        image: boltsImg,
        dataKey: 'FLANGE',
        description: 'Bolts with an integrated washer for better load distribution.'
    },
    'ubolt': {
        title: 'U-Bolts',
        image: boltsImg,
        dataKey: 'UBOLT',
        description: 'Curved bolts used primarily for pipe work and suspension leaf springs.'
    }
};

const BoltsProductPage = () => {
    const navigate = useNavigate();
    const { category } = useParams();
    const [selectedProduct, setSelectedProduct] = useState(null);
    const { addToCart } = useCart();

    const config = categoryConfig[category?.toLowerCase()];
    const products = config ? boltsData[config.dataKey] : [];

    useEffect(() => {
        if (products && products.length > 0) {
            setSelectedProduct(products[0]);
        }
    }, [category, products]);

    if (!config || !products || products.length === 0) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
                <h2>Category Not Found or No Data Available</h2>
                <button onClick={() => navigate('/bolts')} style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>Go Back</button>
            </div>
        );
    }

    if (!selectedProduct) return <div>Loading...</div>;

    return (
        <div className="landing-page">
            <Navbar />

            <div className="product-page-container">
                <div className="categories-header" style={{ marginBottom: '2rem', padding: '0', width: '100%', display: 'flex', justifyContent: 'flex-start' }}>
                    <button className="nav-btn" onClick={() => navigate('/bolts')}>
                        <ArrowLeft className="arrow-icon" />
                    </button>
                </div>

                <div className="product-detail-wrapper">
                    <div className="product-detail-layout">

                        <div className="product-image-section">
                            <img
                                src={config.image}
                                alt={config.title}
                            />

                            <div style={{
                                position: 'absolute',
                                bottom: '2rem',
                                right: '2rem',
                                background: 'rgba(249, 115, 22, 0.9)',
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

                        <div className="product-info-section">
                            <span className="product-category-label">PREMIUM FASTENERS</span>
                            <h1 className="product-title">
                                {config.title}
                            </h1>

                            <div className="product-price-wrapper">
                                <span className="product-price">
                                    ₹{selectedProduct.price}
                                </span>
                                <span className="stock-badge">
                                    In Stock
                                </span>
                            </div>

                            <p className="product-description">
                                {config.description}
                            </p>

                            <div className="product-configuration" style={{ marginBottom: '2.5rem' }}>
                                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.75rem', color: '#374151' }}>
                                    Select Size / Part Number
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <select
                                        className="product-select"
                                        value={products.indexOf(selectedProduct)}
                                        onChange={(e) => setSelectedProduct(products[e.target.value])}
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

                            <div className="product-actions">
                                <button className="add-to-cart-btn"
                                    onClick={() => addToCart({ ...selectedProduct, category: config.title, image: config.image })}
                                >
                                    <ShoppingCart size={24} />
                                    Add to Cart
                                </button>

                                <button className="wishlist-btn">
                                    <Heart size={24} />
                                </button>
                            </div>

                            <div className="feature-list">
                                <div className="feature-item">
                                    <div style={{ background: '#dcfce7', padding: '0.25rem', borderRadius: '50%' }}>
                                        <Check size={14} color="#16a34a" />
                                    </div>
                                    <span style={{ fontSize: '0.9rem' }}>High Tensile</span>
                                </div>
                                <div className="feature-item">
                                    <div style={{ background: '#dcfce7', padding: '0.25rem', borderRadius: '50%' }}>
                                        <Check size={14} color="#16a34a" />
                                    </div>
                                    <span style={{ fontSize: '0.9rem' }}>Corrosion Resistant</span>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BoltsProductPage;
