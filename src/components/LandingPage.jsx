import React, { useState } from 'react';
import { Search, ShoppingCart, User, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import heroImage from '../assets/landing_hero.png';
import filter_2 from '../assets/Filter-2.png';
import filter_3 from '../assets/filter_3.png';
import logoImage from '../assets/LOGO.png';
import clampsImg from '../assets/category_clamps.png';
import boltsImg from '../assets/category_bolts.png';
import filtersImg from '../assets/category_filters.png';
import pipesImg from '../assets/category_pipes.png';
import logosImg from '../assets/category_logos.png';

const LandingPage = () => {
    const [hoveredPart, setHoveredPart] = useState(null);
    const navigate = useNavigate();

    const categories = [
        { title: 'Clamps', image: clampsImg, action: 'Explore Now', path: '/clamps' },
        { title: 'Bolts', image: boltsImg, action: 'Explore Now' },
        { title: 'Filters', image: filtersImg, action: 'Explore Now' },
        { title: 'Pipes', image: pipesImg, action: 'Explore Now' },
        { title: 'Company Logos', image: logosImg, action: 'Explore Now' },
    ];

    const handleCategoryClick = (path) => {
        if (path) {
            navigate(path);
        }
    };

    return (
        <div className="landing-page">
            {/* Navbar */}
            <nav className="navbar">
                <div className="logo-section">
                    <img src={logoImage} alt="Arihant Automobiles" className="logo-img" />
                    <span className="logo-text">ARIHANT<br /><span className="logo-subtext">AUTOMOBILES</span></span>
                </div>

                <div className="nav-links">
                    <a href="#" className="active">Home</a>
                    <a href="#">Shop Parts</a>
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

            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1>
                        Experience the <br />
                        Future of Auto Parts
                    </h1>
                    <p>
                        Discover top-quality parts for your vehicle. We provide the best engineering solutions for your automotive needs.
                    </p>
                    <a href="#categories" style={{ textDecoration: "none" }} className="btn-primary">
                        Explore Now
                    </a>
                </div>

                <div style={{ position: "relative", display: "flex" }} className="hero-image">
                    <img
                        src={heroImage}
                        alt="Transparent Car with Parts"
                    />
                    <img
                        className={`part-car filter-part ${hoveredPart === 'filter' ? 'active' : ''}`}
                        src={filter_2}
                        style={{ height: "60px", position: "absolute", left: "382px", bottom: "142px", width: "auto" }}
                        alt="Filter"
                        onMouseEnter={() => setHoveredPart('filter')}
                        onMouseLeave={() => setHoveredPart(null)}
                    />
                    <img
                        className={`part-car filter-part ${hoveredPart === 'filter' ? 'active' : ''}`}
                        src={filter_3}
                        style={{ height: "65px", position: "absolute", left: "256px", bottom: "403px", width: "auto" }}
                        alt="Filter 2"
                        onMouseEnter={() => setHoveredPart('filter')}
                        onMouseLeave={() => setHoveredPart(null)}
                    />
                </div>
            </section>

            {/* Featured Categories */}
            <div id='categories' className="categories-wrapper">
                <section className="categories-section">
                    <div className="categories-header">
                        <h2>Featured Categories</h2>
                        <div className="categories-nav">
                            <button className="nav-btn prev">
                                <ArrowRight className="arrow-icon" />
                            </button>
                            <button className="nav-btn next">
                                <ArrowRight className="arrow-icon" />
                            </button>
                        </div>
                    </div>

                    <div className="categories-grid">
                        {categories.map((cat, index) => (
                            <div key={index} className="category-card" onClick={() => handleCategoryClick(cat.path)} style={{ cursor: cat.path ? 'pointer' : 'default' }}>
                                <div className="card-image-wrapper">
                                    <img src={cat.image} alt={cat.title} className="category-img" />
                                </div>
                                <h3>{cat.title}</h3>
                                <button className="card-btn">
                                    {cat.action}
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default LandingPage;
