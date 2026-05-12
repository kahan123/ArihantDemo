import React from 'react';
import { ArrowLeft, Globe, Settings, Truck, Phone, ShieldCheck, PenTool } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ServicesPage = () => {
    const navigate = useNavigate();
    const mainRef = React.useRef(null);

    React.useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".header-section > *", {
                y: 50,
                opacity: 0,
                duration: 1,
                stagger: 0.2,
                ease: "power3.out"
            });

            gsap.from(".service-card", {
                y: 50,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                clearProps: "all",
                ease: "power3.out"
            });

            gsap.from(".cta-section", {
                scrollTrigger: {
                    trigger: ".cta-section",
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                },
                scale: 0.95,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            });
        }, mainRef);

        return () => ctx.revert();
    }, []);

    const services = [
        {
            title: 'Custom Manufacturing',
            description: 'Precision engineering for bespoke automotive components tailored to your exact specifications. We handle everything from prototyping to mass production.',
            icon: <Settings size={48} color="#F97316" />,
            action: 'Request Quote'
        },
        {
            title: 'Global Export',
            description: 'Reliable international shipping and logistics. We supply high-quality parts to automotive markets worldwide with efficient customs handling.',
            icon: <Globe size={48} color="#F97316" />,
            action: 'Learn More'
        },
        {
            title: 'Fleet Supply Solutions',
            description: 'Dedicated supply chains for taxi fleets, transport agencies, and repair chains. Get bulk pricing and priority support.',
            icon: <Truck size={48} color="#F97316" />,
            action: 'Contact Sales'
        },
        {
            title: 'Technical Consultation',
            description: 'Expert advice on part selection, compatibility, and performance upgrades. Our engineers are here to help you make the right choice.',
            icon: <PenTool size={48} color="#F97316" />,
            action: 'Book Call'
        },
        {
            title: 'Quality Assurance',
            description: 'Rigorous testing and certification services to ensure all parts meet international safety and performance standards.',
            icon: <ShieldCheck size={48} color="#F97316" />,
            action: 'View Standards'
        },
        {
            title: '24/7 Support',
            description: 'Round-the-clock customer service to assist with orders, tracking, and product queries anytime, anywhere.',
            icon: <Phone size={48} color="#F97316" />,
            action: 'Get Support'
        }
    ];

    return (
        <div className="landing-page" ref={mainRef} style={{ background: 'var(--bg-body)', color: 'var(--text-primary)' }}>
            <Navbar />

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '80px', maxWidth: '1280px', margin: '0 auto' }}>

                <div className="header-section" style={{ textAlign: 'center', marginBottom: '4rem', padding: '0 2rem' }}>
                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: '800',
                        marginBottom: '1rem',
                        background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--text-secondary) 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        letterSpacing: '-0.025em'
                    }}>
                        Our Premium Services
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto', lineHeight: '1.6' }}>
                        Beyond parts, we provide comprehensive solutions to empower your automotive business.
                    </p>
                </div>

                <div className="services-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '2.5rem', 
                    padding: '0 2rem'
                }}>
                    {services.map((service, index) => (
                        <div key={index} style={{ opacity: 0 }} className="service-card">
                            <div style={{
                                background: 'var(--primary-light)',
                                padding: '1rem',
                                borderRadius: '1rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {service.icon}
                            </div>

                            <div>
                                <h3>
                                    {service.title}
                                </h3>
                                <p>
                                    {service.description}
                                </p>
                            </div>

                            <button>
                                {service.action} →
                            </button>
                        </div>
                    ))}
                </div>

                <div className="cta-section" style={{
                    marginTop: '6rem',
                    background: '#111827',
                    borderRadius: '2rem',
                    padding: '4rem 2rem',
                    textAlign: 'center',
                    margin: '6rem 2rem 0',
                    color: 'white'
                }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Need a Custom Solution?</h2>
                    <p style={{ fontSize: '1.25rem', color: '#9ca3af', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
                        Contact our engineering team to discuss your specific requirements. We specialize in non-standard part fabrication.
                    </p>
                    <button style={{
                        background: '#F97316',
                        color: 'white',
                        border: 'none',
                        padding: '1rem 2.5rem',
                        fontSize: '1.125rem',
                        fontWeight: '600',
                        borderRadius: '999px',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                    }}
                        onMouseOver={(e) => e.target.style.background = '#ea580c'}
                        onMouseOut={(e) => e.target.style.background = '#F97316'}
                    >
                        Contact Us
                    </button>
                </div>

            </div>
            <Footer />
        </div>
    );
};

export default ServicesPage;
