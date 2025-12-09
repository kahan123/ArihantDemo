import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'react-bootstrap-icons';
import Navbar from './Navbar';
import clampsImg from '../assets/category_clamps.png';
import boltsImg from '../assets/category_bolts.png';
import filtersImg from '../assets/category_filters.png';
import pipesImg from '../assets/category_pipes.png';
import logosImg from '../assets/category_logos.png';
import gsap from 'gsap';

const ShopPage = () => {
    const navigate = useNavigate();
    const mainRef = React.useRef(null);

    React.useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".shop-page-header > *", {
                y: 50,
                opacity: 0,
                duration: 1,
                stagger: 0.2,
                ease: "power3.out"
            });

            gsap.from(".shop-card", {
                y: 50,
                opacity: 0,
                scale: 0.9,
                duration: 0.6,
                stagger: 0.1,
                clearProps: "all",
                ease: "back.out(1.7)",
                delay:0.2
            });
        }, mainRef);

        return () => ctx.revert();
    }, []);

    const categories = [
        { title: 'Clamps', image: clampsImg, action: 'Explore Now', path: '/clamps' },
        { title: 'Bolts', image: boltsImg, action: 'Explore Now', path: '/bolts' },
        { title: 'Filters', image: filtersImg, action: 'Explore Now', path: '/filters' },
        { title: 'Pipes', image: pipesImg, action: 'Explore Now', path: '/pipes' },
        { title: 'Company Logos', image: logosImg, action: 'Explore Now', path: '/logos' },
    ];

    const handleCategoryClick = (path) => {
        if (path) {
            navigate(path);
        }
    };

    return (
        <div className="landing-page" ref={mainRef} style={{ background: '#f6f5f6' }}>
            <Navbar />
            <div className="container" style={{ paddingTop: '80px', paddingBottom: '80px', alignItems: 'center' }}>
                <div className="shop-page-header">
                    <h1>Explore Our Catalog</h1>
                    <p>Discover high-precision automotive components designed for performance and durability.</p>
                </div>

                <div className="shop-grid">
                    {categories.map((cat, index) => (
                        <div
                            key={index}
                            className="shop-card"
                            onClick={() => handleCategoryClick(cat.path)}
                            style={{ cursor: cat.path ? 'pointer' : 'default', opacity: 0}}
                        >
                            <div className="shop-card-image">
                                <img src={cat.image} alt={cat.title} />
                                {!cat.path && (
                                    <div className="shop-card-overlay">Coming Soon</div>
                                )}
                            </div>
                            <div className="shop-card-content">
                                <h3>{cat.title}</h3>
                                {cat.path && (
                                    <div className="shop-card-action">
                                        <span>View Products</span>
                                        <ArrowRight size={20} />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ShopPage;
