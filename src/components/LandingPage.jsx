import React, { useState } from 'react';
import { ArrowRight } from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import baseCar from '../assets/BASE.png';
import backPart from '../assets/back.png';
import filter1 from '../assets/filter1.png';
import filter2 from '../assets/filter2.png';
import filter3 from '../assets/filter3.png';
import gear1 from '../assets/gear1.png';
import gear2 from '../assets/gear2.png';
import gear3 from '../assets/gear3.png';
import somePart1 from '../assets/somePart1.png';
import somePart2 from '../assets/somePart2.png';
import wires from '../assets/wires.png';
import wires1 from '../assets/wires1.png';

import clampsImg from '../assets/category_clamps.png';
import boltsImg from '../assets/category_bolts.png';
import filtersImg from '../assets/category_filters.png';
import pipesImg from '../assets/category_pipes.png';
import logosImg from '../assets/category_logos.png';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LandingPage = () => {
    const navigate = useNavigate();
    const sectionRef = React.useRef(null);
    const mainRef = React.useRef(null);

    React.useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            const timeline = gsap.timeline();

            // 1. Fly In (Outside -> In)
            timeline.from(".hero-part", {
                x: () => Math.random() * 1000 - 500,
                y: () => Math.random() * 1000 - 500,
                opacity: 0,
                rotation: () => Math.random() * 720 - 360,
                duration: 1.5,
                stagger: 0.1,
                ease: "power4.out"
            });

            // 2. Simple Wiggle
            timeline.to(".hero-part", {
                y: "+=5",
                rotation: "+=2",
                duration: 1,
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut",
                stagger: {
                    each: 0.1,
                    from: "random"
                }
            });

            // 3. Hero Text Animation
            gsap.from(".hero-content > *", {
                y: 50,
                opacity: 0,
                duration: 1,
                stagger: 0.2,
                ease: "power3.out",
                delay: 0.5
            });

            // 4. Featured Categories Header
            gsap.from(".categories-header", {
                scrollTrigger: {
                    trigger: ".categories-section",
                    start: "top 80%",
                    toggleActions: "play none none none"
                },
                y: 50,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            });

            // 5. Product Cards Pop Animation
            gsap.from(".category-card", {
                scrollTrigger: {
                    trigger: ".categories-grid",
                    start: "top 85%",
                    toggleActions: "play none none none"
                },
                y: 50,
                opacity: 0,
                scale: 0.8, // Start slightly smaller
                duration: 0.6, // Snappier pop
                stagger: 0.1,
                clearProps: "all", // Release control to CSS for hover effects
                ease: "back.out(1.7)" // Bouncy pop effect
            });

        }, mainRef); // Scope to main container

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
        <div className="landing-page" ref={mainRef}>
            <Navbar />

            <section className="hero-section">
                <div className="hero-content">
                    <h1>
                        Experience the <br />
                        Future of Auto Parts
                    </h1>
                    <p>
                        Discover top-quality parts for your vehicle. We provide the best engineering solutions for your automotive needs.
                    </p>
                    <button
                        onClick={() => {
                            const categoriesSection = document.getElementById('categories');
                            if (categoriesSection) {
                                categoriesSection.scrollIntoView({ behavior: 'smooth' });
                            }
                        }}
                        className="btn-primary"
                    >
                        Explore Now
                    </button>
                </div>

                <div className="hero-image-container" ref={sectionRef}>

                    <img src={baseCar} alt="Car Base" style={{ position: 'absolute', top: '0%', left: '0%', width: '100%', zIndex: 1 }} />

                    <img src={backPart} className="hero-part" style={{ position: 'absolute', top: '34%', left: '66%', width: '23%', zIndex: 2 }} />
                    <img src={filter1} className="hero-part" style={{ position: 'absolute', top: '99%', left: '62%', width: '13.5%', zIndex: 2 }} />
                    <img src={filter2} className="hero-part" style={{ position: 'absolute', top: '77%', left: '83%', width: '13%', zIndex: 2 }} />
                    <img src={gear1} className="hero-part" style={{ position: 'absolute', top: '86%', left: '66.5%', width: '24%', zIndex: 2 }} />
                    <img src={gear2} className="hero-part" style={{ position: 'absolute', top: '91.2%', left: '49.7%', width: '14.5%', zIndex: 2 }} />
                    <img src={gear3} className="hero-part" style={{ position: 'absolute', top: '45%', left: '32%', width: '11%', zIndex: 2 }} />
                    <img src={somePart1} className="hero-part" style={{ position: 'absolute', top: '35.5%', left: '83%', width: '12.5%', zIndex: 2 }} />
                    <img src={somePart2} className="hero-part" style={{ position: 'absolute', top: '30%', left: '60%', width: '10%', zIndex: 2 }} />
                    <img src={wires} className="hero-part" style={{ position: 'absolute', top: '55%', left: '85.5%', width: '13%', zIndex: 2 }} />
                    <img src={wires1} className="hero-part" style={{ position: 'absolute', top: '36%', left: '51.8%', width: '8%', zIndex: 2 }} />
                    <img src={filter3} className="hero-part" style={{ position: 'absolute', top: '36%', left: '42%', width: '10%', zIndex: 2 }} />
                </div>
            </section>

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

            <Footer />
        </div>
    );
};

export default LandingPage;
