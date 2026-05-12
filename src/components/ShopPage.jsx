import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Grid3X3, List, ArrowRight } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import Breadcrumb from './Breadcrumb';
import { categories, catalog } from '../data/catalog';
import { formatPriceShort, setPageTitle } from '../utils/helpers';
import gsap from 'gsap';

const ShopPage = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const mainRef = React.useRef(null);

    useEffect(() => { setPageTitle('Shop Parts'); }, []);

    const allSubcategories = useMemo(() => {
        const subs = [];
        for (const [parentSlug, parent] of Object.entries(catalog)) {
            for (const sub of parent.subcategories) {
                const products = parent.data[sub.dataKey] || [];
                subs.push({
                    ...sub,
                    parentSlug,
                    parentTitle: parent.title,
                    productCount: products.length,
                    priceRange: products.length > 0
                        ? `${formatPriceShort(Math.min(...products.map(p => p.price)))} – ${formatPriceShort(Math.max(...products.map(p => p.price)))}`
                        : 'N/A',
                });
            }
        }
        return subs;
    }, []);

    const filteredSubs = useMemo(() => {
        if (!searchQuery.trim()) return allSubcategories;
        const q = searchQuery.toLowerCase();
        return allSubcategories.filter(s =>
            s.fullTitle.toLowerCase().includes(q) ||
            s.parentTitle.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q)
        );
    }, [searchQuery, allSubcategories]);

    React.useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".shop-hero > *", { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" });
            gsap.from(".shop-card", { y: 30, opacity: 0, scale: 0.97, duration: 0.4, stagger: 0.05, clearProps: "all", ease: "power3.out", delay: 0.3 });
        }, mainRef);
        return () => ctx.revert();
    }, []);

    return (
        <div className="landing-page" ref={mainRef}>
            <Navbar />
            <div className="page-container">
                <Breadcrumb items={[{ label: 'Shop' }]} />

                <div className="shop-hero">
                    <h1 className="section-title">All Products</h1>
                    <p className="section-subtitle">
                        {allSubcategories.length} subcategories across {categories.length} product families
                    </p>

                    <div className="shop-controls">
                        <div className="shop-search-wrap">
                            <Search size={18} className="shop-search-icon" />
                            <input
                                type="text"
                                placeholder="Filter categories..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="shop-search-input"
                            />
                        </div>
                        <div className="shop-view-toggle">
                            <button
                                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                                onClick={() => setViewMode('grid')}
                            >
                                <Grid3X3 size={18} />
                            </button>
                            <button
                                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                                onClick={() => setViewMode('list')}
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {filteredSubs.length === 0 ? (
                    <div className="shop-empty">
                        <p>No categories match "<strong>{searchQuery}</strong>"</p>
                    </div>
                ) : (
                    <div className={`shop-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
                        {filteredSubs.map((sub, i) => (
                            <div
                                key={`${sub.parentSlug}-${sub.slug}`}
                                className="shop-card"
                                onClick={() => navigate(`/${sub.parentSlug}/${sub.slug}`)}
                            >
                                <div className="shop-card-img-wrap">
                                    <img src={sub.image} alt={sub.fullTitle} className="shop-card-img" />
                                    <span className="shop-card-parent-badge">{sub.parentTitle}</span>
                                </div>
                                <div className="shop-card-info">
                                    <h3 className="shop-card-title">{sub.fullTitle}</h3>
                                    <p className="shop-card-desc">{sub.description}</p>
                                    <div className="shop-card-meta">
                                        <span className="shop-card-count">{sub.productCount} sizes</span>
                                        <span className="shop-card-price">{sub.priceRange}</span>
                                    </div>
                                    <button className="shop-card-btn">
                                        View Products <ArrowRight size={14} />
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

export default ShopPage;
