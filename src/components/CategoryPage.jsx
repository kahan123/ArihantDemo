import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import Breadcrumb from './Breadcrumb';
import { catalog } from '../data/catalog';
import { setPageTitle } from '../utils/helpers';
import gsap from 'gsap';

const CategoryPage = () => {
    const navigate = useNavigate();
    const { parent } = useParams();
    const mainRef = React.useRef(null);

    const parentData = catalog[parent];

    useEffect(() => {
        if (parentData) {
            setPageTitle(`${parentData.title} Categories`);
        }
    }, [parentData]);

    React.useLayoutEffect(() => {
        if (!parentData) return;
        const ctx = gsap.context(() => {
            gsap.from(".cat-page-title", {
                y: 30,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out"
            });
            gsap.from(".category-card", {
                y: 40,
                opacity: 0,
                scale: 0.95,
                duration: 0.5,
                stagger: 0.08,
                clearProps: "all",
                ease: "back.out(1.7)",
                delay: 0.2
            });
        }, mainRef);
        return () => ctx.revert();
    }, [parent, parentData]);

    if (!parentData) {
        navigate('/404', { replace: true });
        return null;
    }

    const breadcrumbItems = [
        { label: 'Shop', path: '/shop' },
        { label: parentData.title },
    ];

    return (
        <div className="landing-page" ref={mainRef}>
            <Navbar />
            <div className="page-container">
                <Breadcrumb items={breadcrumbItems} />
                <h1 className="cat-page-title">{parentData.title} Categories</h1>
                <p className="cat-page-subtitle">
                    Browse our range of {parentData.title.toLowerCase()} — select a type to explore available sizes and specifications.
                </p>

                <div className="categories-grid">
                    {parentData.subcategories.map((sub, index) => (
                        <div
                            key={index}
                            className="category-card"
                            onClick={() => navigate(`/${parent}/${sub.slug}`)}
                        >
                            <div className="card-image-wrapper">
                                <img src={sub.image} alt={sub.title} className="category-img" />
                            </div>
                            <h3>{sub.title}</h3>
                            <p className="card-description">{sub.fullTitle}</p>
                            <button className="card-btn">View Sizes</button>
                        </div>
                    ))}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default CategoryPage;
