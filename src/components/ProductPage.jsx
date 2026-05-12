import React, { useState, useEffect } from 'react';
import { Heart, Check, ChevronDown, ShoppingCart, Star, Minus, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import Breadcrumb from './Breadcrumb';
import { catalog, getSubcategory, getProducts, mockReviews } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPriceShort, setPageTitle } from '../utils/helpers';
import gsap from 'gsap';

const ProductPage = () => {
    const navigate = useNavigate();
    const { parent, category } = useParams();
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('specs');
    const [recentViewed, setRecentViewed] = useState([]);
    const { addToCart } = useCart();
    const { addToWishlist, isInWishlist } = useWishlist();
    const mainRef = React.useRef(null);

    const parentData = catalog[parent];
    const subConfig = getSubcategory(parent, category);
    const products = getProducts(parent, category);

    useEffect(() => {
        if (products && products.length > 0) {
            setSelectedProduct(products[0]);
            setQuantity(1);
        }
    }, [parent, category]);

    useEffect(() => {
        if (subConfig) {
            setPageTitle(subConfig.fullTitle);
        }
    }, [subConfig]);

    // Track recently viewed
    useEffect(() => {
        if (!subConfig) return;
        try {
            const raw = sessionStorage.getItem('arihant_recent_viewed');
            const list = raw ? JSON.parse(raw) : [];
            
            // Set state showing previously viewed (excluding the current page itself!)
            setRecentViewed(list.filter(item => item.category !== category));

            // Append current page to the list and store
            const updated = [
                { parent, category, title: subConfig.fullTitle, image: subConfig.image },
                ...list.filter(item => item.category !== category)
            ].slice(0, 4);
            sessionStorage.setItem('arihant_recent_viewed', JSON.stringify(updated));
        } catch (e) {
            console.error('Error tracking recently viewed products:', e);
        }
    }, [parent, category, subConfig]);

    React.useLayoutEffect(() => {
        if (!subConfig) return;
        const ctx = gsap.context(() => {
            gsap.from(".product-image-section", {
                x: -40,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out"
            });
            gsap.from(".product-info-section", {
                x: 40,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                delay: 0.15
            });
        }, mainRef);
        return () => ctx.revert();
    }, [parent, category, subConfig]);

    if (!parentData || !subConfig || !products || products.length === 0) {
        return (
            <div className="landing-page">
                <Navbar />
                <div className="page-container not-found-inline">
                    <h2>Category Not Found</h2>
                    <p>The product category you're looking for doesn't exist or has no data.</p>
                    <button className="btn-primary" onClick={() => navigate(`/${parent || 'shop'}`)}>Go Back</button>
                </div>
            </div>
        );
    }

    if (!selectedProduct) return null;

    const wishlisted = isInWishlist(selectedProduct.part_no, subConfig.fullTitle);

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({ ...selectedProduct, category: subConfig.fullTitle, image: subConfig.image });
        }
        setQuantity(1);
    };

    const handleWishlist = () => {
        addToWishlist({ ...selectedProduct, category: subConfig.fullTitle, image: subConfig.image });
    };

    const breadcrumbItems = [
        { label: 'Shop', path: '/shop' },
        { label: parentData.title, path: `/${parent}` },
        { label: subConfig.fullTitle },
    ];

    const avgRating = (mockReviews.reduce((s, r) => s + r.rating, 0) / mockReviews.length).toFixed(1);

    return (
        <div className="landing-page" ref={mainRef}>
            <Navbar />
            <div className="page-container">
                <Breadcrumb items={breadcrumbItems} />

                <div className="product-detail-layout">
                    {/* Image Section */}
                    <div className="product-image-section">
                        <img src={subConfig.image} alt={subConfig.fullTitle} />
                        <div className="product-image-badge">
                            {selectedProduct.size}
                        </div>
                    </div>

                    {/* Info Section */}
                    <div className="product-info-section">
                        <span className="product-category-label">{parentData.tagline}</span>
                        <h1 className="product-title">{subConfig.fullTitle}</h1>

                        <div className="product-rating-row">
                            <div className="steering-wheel-rating-row" title={`Rated ${avgRating} out of 5 steering wheels`}>
                                {[1, 2, 3, 4, 5].map(s => (
                                    <svg key={s} className={`steering-wheel-icon ${s <= Math.round(avgRating) ? 'filled' : ''}`} viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="10" />
                                        <circle cx="12" cy="12" r="2.5" />
                                        <path d="M2 12h7.5M14.5 12H22M12 14.5V22" />
                                    </svg>
                                ))}
                            </div>
                            <span className="product-rating-text">{avgRating} ({mockReviews.length} garage inspections)</span>
                        </div>

                        <div className="product-price-wrapper">
                            <span className="product-price">{formatPriceShort(selectedProduct.price)}</span>
                            <span className="stock-badge">In Stock</span>
                        </div>

                        <p className="product-description">{subConfig.description}</p>

                        {/* Size Selector */}
                        <div className="product-configuration">
                            <label className="config-label">Select Size / Part Number</label>
                            <div className="select-wrapper">
                                <select
                                    className="product-select"
                                    value={products.indexOf(selectedProduct)}
                                    onChange={(e) => {
                                        setSelectedProduct(products[e.target.value]);
                                        setQuantity(1);
                                    }}
                                >
                                    {products.map((item, index) => (
                                        <option key={index} value={index}>
                                            {item.size} — Part: {item.part_no}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="select-chevron" />
                            </div>
                        </div>

                        {/* Quantity */}
                        <div className="product-quantity-row">
                            <label className="config-label">Quantity</label>
                            <div className="quantity-controls">
                                <button
                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                    disabled={quantity <= 1}
                                    className="qty-btn"
                                >
                                    <Minus size={16} />
                                </button>
                                <span className="qty-value">{quantity}</span>
                                <button onClick={() => setQuantity(q => q + 1)} className="qty-btn">
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="product-actions">
                            <button className="add-to-cart-btn" onClick={handleAddToCart}>
                                <ShoppingCart size={20} />
                                Install Part{quantity > 1 ? ` (${quantity})` : ''}
                            </button>
                            <button
                                className={`wishlist-btn ${wishlisted ? 'wishlisted' : ''}`}
                                onClick={handleWishlist}
                            >
                                <Heart size={20} fill={wishlisted ? '#ef4444' : 'none'} />
                            </button>
                        </div>

                        {/* Features */}
                        <div className="feature-list">
                            {parentData.features.map((feat, i) => (
                                <div key={i} className="feature-item">
                                    <div className="feature-check">
                                        <Check size={14} />
                                    </div>
                                    <span>{feat}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Tabs: Specs / Reviews */}
                <div className="product-tabs">
                    <div className="product-tab-nav">
                        <button
                            className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                            onClick={() => setActiveTab('specs')}
                        >
                            Specifications
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reviews')}
                        >
                            Reviews ({mockReviews.length})
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'allSizes' ? 'active' : ''}`}
                            onClick={() => setActiveTab('allSizes')}
                        >
                            All Sizes ({products.length})
                        </button>
                    </div>

                    <div className="product-tab-content">
                        {activeTab === 'specs' && (
                            <div className="specs-grid">
                                <div className="spec-row"><span className="spec-label">Part Number</span><span className="spec-value">{selectedProduct.part_no}</span></div>
                                <div className="spec-row"><span className="spec-label">Size</span><span className="spec-value">{selectedProduct.size}</span></div>
                                <div className="spec-row"><span className="spec-label">Category</span><span className="spec-value">{subConfig.fullTitle}</span></div>
                                <div className="spec-row"><span className="spec-label">Material</span><span className="spec-value">{parent === 'clamps' && category === 'sswd' ? 'Stainless Steel' : parent === 'clamps' ? 'Mild Steel' : 'Standard'}</span></div>
                                <div className="spec-row"><span className="spec-label">Price</span><span className="spec-value">{formatPriceShort(selectedProduct.price)}</span></div>
                                <div className="spec-row"><span className="spec-label">Availability</span><span className="spec-value stock-text">In Stock</span></div>
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div className="reviews-list">
                                {mockReviews.map(review => (
                                    <div key={review.id} className="review-card">
                                        <div className="review-header">
                                            <div className="review-avatar">{review.name.charAt(0)}</div>
                                            <div className="review-meta">
                                                <span className="review-name">{review.name}</span>
                                                <div className="steering-wheel-rating-row" style={{ marginTop: '0.15rem' }}>
                                                    {[1, 2, 3, 4, 5].map(s => (
                                                        <svg key={s} className={`steering-wheel-icon ${s <= review.rating ? 'filled' : ''}`} style={{ width: '13px', height: '13px' }} viewBox="0 0 24 24">
                                                            <circle cx="12" cy="12" r="10" />
                                                            <circle cx="12" cy="12" r="2.5" />
                                                            <path d="M2 12h7.5M14.5 12H22M12 14.5V22" />
                                                        </svg>
                                                    ))}
                                                </div>
                                            </div>
                                            <span className="review-date">{new Date(review.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                        </div>
                                        <p className="review-comment">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'allSizes' && (
                            <div className="sizes-table-wrap">
                                <table className="sizes-table">
                                    <thead>
                                        <tr>
                                            <th>Part No.</th>
                                            <th>Size</th>
                                            <th>Price</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map((item, index) => (
                                            <tr
                                                key={index}
                                                className={selectedProduct.part_no === item.part_no ? 'active-row' : ''}
                                                onClick={() => setSelectedProduct(item)}
                                            >
                                                <td>{item.part_no}</td>
                                                <td>{item.size}</td>
                                                <td>{formatPriceShort(item.price)}</td>
                                                <td>
                                                    <button
                                                        className="table-cart-btn"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            addToCart({ ...item, category: subConfig.fullTitle, image: subConfig.image });
                                                        }}
                                                    >
                                                        <ShoppingCart size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recently Viewed Carousel */}
                {recentViewed && recentViewed.length > 0 && (
                    <div className="recent-view-section animate-fade-in">
                        <div className="recent-view-container">
                            <h2 className="recent-view-title">Recently Viewed Components</h2>
                            <p className="recent-view-subtitle">Items you recently inspected in our catalog</p>
                            <div className="recent-view-grid">
                                {recentViewed.map((item, idx) => (
                                    <div 
                                        key={idx} 
                                        className="recent-view-card"
                                        onClick={() => {
                                            navigate(`/shop/${item.parent}/${item.category}`);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                    >
                                        <div className="recent-view-img">
                                            <img src={item.image} alt={item.title} />
                                        </div>
                                        <div className="recent-view-details">
                                            <h4>{item.title}</h4>
                                            <span className="recent-view-link">Inspect Fitment →</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default ProductPage;
