import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { Target, Award, Users, Globe } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const AboutPage = () => {
    const mainRef = React.useRef(null);

    React.useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            // Hero Section Animation
            gsap.from(".hero-content > *", {
                y: 50,
                opacity: 0,
                duration: 1,
                stagger: 0.2,
                ease: "power3.out"
            });

            // Stats Animation
            gsap.from(".stats-card", {
                scrollTrigger: {
                    trigger: ".stats-grid",
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                },
                y: 50,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "back.out(1.7)"
            });

            // Story Section
            gsap.from(".story-section", {
                scrollTrigger: {
                    trigger: ".story-section",
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                },
                x: -50,
                opacity: 0,
                duration: 1,
                ease: "power3.out" // Fixed severity by closing string properly
            });

            // Mission Section
            gsap.from(".mission-section", {
                scrollTrigger: {
                    trigger: ".mission-section",
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                },
                x: 50, // slide from right
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            });

        }, mainRef);

        return () => ctx.revert();
    }, []);
    return (
        <div className="landing-page" ref={mainRef} style={{ background: 'var(--bg-body)', color: 'var(--text-primary)' }}>
            <Navbar />

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '80px', maxWidth: '1280px', margin: '0 auto' }}>

                {/* Hero Section */}
                <div className="hero-content" style={{ textAlign: 'center', marginBottom: '6rem', padding: '0 2rem' }}>
                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: '800',
                        marginBottom: '1rem',
                        background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--text-secondary) 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        letterSpacing: '-0.025em'
                    }}>
                        Driving Excellence Since 1995
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: '1.6' }}>
                        Arihant Auto Mobiles has been a trusted leader in the automotive components industry,
                        delivering precision-engineered parts to clients across the globe.
                    </p>
                </div>

                {/* Stats / Highlights */}
                <div className="stats-grid" style={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '2rem',
                    marginBottom: '6rem',
                    padding: '0 2rem'
                }}>
                    {[
                        { label: 'Years Experience', value: '25+', icon: <Award className="text-orange-500" size={32} color="var(--primary)" /> },
                        { label: 'Global Partners', value: '50+', icon: <Globe className="text-orange-500" size={32} color="var(--primary)" /> },
                        { label: 'Team Members', value: '100+', icon: <Users className="text-orange-500" size={32} color="var(--primary)" /> },
                        { label: 'Parts Delivered', value: '1M+', icon: <Target className="text-orange-500" size={32} color="var(--primary)" /> }
                    ].map((stat, index) => (
                        <div key={index} className="stats-card" style={{
                            background: 'var(--bg-white)',
                            border: '1px solid var(--border-light)',
                            padding: '2rem',
                            borderRadius: '1.5rem',
                            textAlign: 'center',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '1rem',
                            flex: '1',
                            minWidth: '200px',
                            maxWidth: '280px'
                        }}>
                            <div style={{ background: 'var(--primary-light)', padding: '1rem', borderRadius: '50%' }}>
                                {stat.icon}
                            </div>
                            <div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{stat.value}</div>
                                <div style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Our Story / Mission */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4rem',
                    padding: '0 2rem'
                }}>
                    <div className="story-section" style={{
                        background: 'var(--bg-white)',
                        border: '1px solid var(--border-light)',
                        borderRadius: '2rem',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)'
                    }}>
                        <div style={{ flex: '1 1 400px', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Our Story</h2>
                            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '1.5rem' }}>
                                Founded with a vision to revolutionize the auto parts supply chain, Arihant Auto Mobiles started as a small local distributor.
                                Through unwavering dedication to quality and customer satisfaction, we have grown into a premier supplier serving B2B and B2C markets internationally.
                            </p>
                            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                                We specialize in hard-to-find components and custom fabrication, ensuring that no vehicle stays off the road for long.
                            </p>
                        </div>
                        <div style={{ flex: '1 1 400px', minHeight: '300px', background: 'var(--border-light)' }}>
                            <img
                                src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Warehouse"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        </div>
                    </div>

                    <div className="mission-section" style={{
                        background: 'var(--bg-white)',
                        border: '1px solid var(--border-light)',
                        borderRadius: '2rem',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'row-reverse',
                        flexWrap: 'wrap',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)'
                    }}>
                        <div style={{ flex: '1 1 400px', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Our Mission</h2>
                            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '1.5rem' }}>
                                To empower the automotive industry by providing accessible, high-quality, and reliable components.
                                We aim to bridge the gap between manufacturers and mechanics through technology, logistics, and unparalleled service.
                            </p>
                            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {['Uncompromising Quality', 'Customer-Centric Approach', 'Innovation in Logistics', 'Sustainable Practices'].map((item, i) => (
                                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div style={{ flex: '1 1 400px', minHeight: '300px', background: 'var(--border-light)' }}>
                            <img
                                src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Team meeting"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        </div>
                    </div>
                </div>

            </div>
            <Footer />
        </div>
    );
};

export default AboutPage;
