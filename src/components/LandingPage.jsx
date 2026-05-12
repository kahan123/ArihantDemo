import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Truck, Headphones, RotateCcw, Star, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import CompatibilityChecker from './CompatibilityChecker';
import { categories, testimonials } from '../data/catalog';
import { setPageTitle } from '../utils/helpers';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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

gsap.registerPlugin(ScrollTrigger);

const AnimatedCounter = ({ end, label, suffix = '' }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                let start = 0;
                const duration = 2000;
                const increment = end / (duration / 16);
                const timer = setInterval(() => {
                    start += increment;
                    if (start >= end) { setCount(end); clearInterval(timer); }
                    else setCount(Math.floor(start));
                }, 16);
                observer.disconnect();
            }
        }, { threshold: 0.3 });
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [end]);

    return (
        <div className="stat-counter" ref={ref}>
            <span className="stat-number">{count}{suffix}</span>
            <span className="stat-label">{label}</span>
        </div>
    );
};

const LandingPage = () => {
    const navigate = useNavigate();
    const mainRef = useRef(null);
    const [activeTestimonial, setActiveTestimonial] = useState(0);

    useEffect(() => { setPageTitle(null); }, []);

    React.useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".hero-text-group > *", {
                y: 60,
                opacity: 0,
                duration: 1,
                stagger: 0.15,
                ease: "power3.out"
            });

            const timeline = gsap.timeline();

            // 1. Fly In (Outside -> In)
            timeline.from(".hero-part", {
                x: () => Math.random() * 1000 - 500,
                y: () => Math.random() * 1000 - 500,
                opacity: 0,
                rotation: () => Math.random() * 720 - 360,
                duration: 1.5,
                stagger: 0.05,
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

            gsap.from(".category-card", {
                scrollTrigger: { trigger: ".categories-section", start: "top 80%", toggleActions: "play none none reverse" },
                y: 50,
                opacity: 0,
                scale: 0.95,
                duration: 0.5,
                stagger: 0.1,
                clearProps: "all",
                ease: "back.out(1.7)"
            });

            gsap.from(".why-card", {
                scrollTrigger: { trigger: ".why-section", start: "top 80%", toggleActions: "play none none reverse" },
                y: 40,
                opacity: 0,
                duration: 0.6,
                stagger: 0.1,
                clearProps: "all",
                ease: "power3.out"
            });

            gsap.from(".stat-counter", {
                scrollTrigger: { trigger: ".stats-section", start: "top 85%", toggleActions: "play none none reverse" },
                y: 30,
                opacity: 0,
                duration: 0.6,
                stagger: 0.1,
                ease: "power3.out"
            });

        }, mainRef);
        return () => ctx.revert();
    }, []);

    return (
        <div className="landing-page" ref={mainRef}>
            <Navbar />

            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-inner">
                    <div className="hero-text-group">
                        <h1 className="hero-heading">
                            Your Trusted Partner for
                            <span className="hero-gradient-text"> Quality Auto Parts</span>
                        </h1>
                        <p className="hero-subtext">
                            From precision clamps to heavy-duty bolts — explore 500+ automotive components engineered for reliability and delivered pan-India.
                        </p>
                        <div className="hero-cta-row">
                            <button className="btn-primary hero-btn" onClick={() => navigate('/shop')}>
                                Explore Shop <ArrowRight size={18} />
                            </button>
                            <button className="btn-secondary hero-btn" onClick={() => navigate('/about')}>
                                About Us
                            </button>
                        </div>
                    </div>
                    <div className="hero-image-container">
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
                </div>
            </section>

            {/* Stats Bar */}
            <section className="stats-section">
                <div className="stats-bar">
                    <AnimatedCounter end={500} suffix="+" label="Products" />
                    <AnimatedCounter end={25} suffix="+" label="Years Experience" />
                    <AnimatedCounter end={10000} suffix="+" label="Happy Clients" />
                    <AnimatedCounter end={50} suffix="+" label="Export Countries" />
                </div>
            </section>

            {/* Smart Compatibility Fitment System */}
            <CompatibilityChecker />

            {/* Categories */}
            <section className="categories-section">
                <div className="section-header">
                    <h2 className="section-title">Shop by Category</h2>
                    <p className="section-subtitle">Browse our comprehensive catalog of automotive components</p>
                </div>
                <div className="categories-grid">
                    {categories.map((cat, i) => (
                        <div key={i} className="category-card" onClick={() => navigate(cat.path)}>
                            <div className="card-image-wrapper">
                                <img src={cat.image} alt={cat.title} className="category-img" />
                            </div>
                            <h3>{cat.title}</h3>
                            <button className="card-btn">
                                Explore <ArrowRight size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="why-section">
                <div className="section-header">
                    <h2 className="section-title">Why Choose Arihant?</h2>
                    <p className="section-subtitle">Trusted by thousands of mechanics and businesses across India</p>
                </div>
                <div className="why-grid">
                    {[
                        { icon: <Shield size={28} />, title: 'Genuine Quality', desc: 'Every part is sourced from certified manufacturers and tested for durability.' },
                        { icon: <Truck size={28} />, title: 'Fast Delivery', desc: 'Same-day dispatch with reliable logistics partners across India.' },
                        { icon: <Headphones size={28} />, title: '24/7 Support', desc: 'Our expert team is available round the clock for technical assistance.' },
                        { icon: <RotateCcw size={28} />, title: 'Easy Returns', desc: 'Hassle-free 30-day return policy on all products.' },
                    ].map((item, i) => (
                        <div key={i} className="why-card">
                            <div className="why-icon">{item.icon}</div>
                            <h3>{item.title}</h3>
                            <p>{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Testimonials */}
            <section className="testimonials-section">
                <div className="section-header">
                    <h2 className="section-title">What Our Clients Say</h2>
                </div>
                <div className="testimonial-carousel">
                    <button
                        className="carousel-arrow carousel-prev"
                        onClick={() => setActiveTestimonial(p => p === 0 ? testimonials.length - 1 : p - 1)}
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div className="testimonial-card">
                        <div className="steering-wheel-rating-row" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
                            {[1, 2, 3, 4, 5].map(s => (
                                <svg key={s} className={`steering-wheel-icon ${s <= testimonials[activeTestimonial].rating ? 'filled' : ''}`} style={{ width: '18px', height: '18px' }} viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="10" />
                                    <circle cx="12" cy="12" r="2.5" />
                                    <path d="M2 12h7.5M14.5 12H22M12 14.5V22" />
                                </svg>
                            ))}
                        </div>
                        <p className="testimonial-text">"{testimonials[activeTestimonial].text}"</p>
                        <div className="testimonial-author">
                            <div className="testimonial-avatar">
                                {testimonials[activeTestimonial].name.charAt(0)}
                            </div>
                            <div>
                                <span className="testimonial-name">{testimonials[activeTestimonial].name}</span>
                                <span className="testimonial-role">{testimonials[activeTestimonial].role}</span>
                            </div>
                        </div>
                    </div>
                    <button
                        className="carousel-arrow carousel-next"
                        onClick={() => setActiveTestimonial(p => p === testimonials.length - 1 ? 0 : p + 1)}
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="carousel-dots">
                    {testimonials.map((_, i) => (
                        <button
                            key={i}
                            className={`carousel-dot ${i === activeTestimonial ? 'active' : ''}`}
                            onClick={() => setActiveTestimonial(i)}
                        />
                    ))}
                </div>
            </section>

            {/* CTA Banner */}
            <section className="cta-banner">
                <div className="cta-content">
                    <h2>Ready to Find the Right Part?</h2>
                    <p>Browse our catalog of 500+ premium auto components with competitive B2B pricing.</p>
                    <button className="btn-primary cta-main-btn" onClick={() => navigate('/shop')}>
                        Start Shopping <ArrowRight size={18} />
                    </button>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default LandingPage;
