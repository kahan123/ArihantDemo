import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, RotateCcw, ShieldAlert, Wrench } from 'lucide-react';
import { setPageTitle } from '../utils/helpers';
import gsap from 'gsap';

const NotFoundPage = () => {
    const navigate = useNavigate();
    const [speed, setSpeed] = useState(0);

    useEffect(() => {
        setPageTitle('Route Misfire: 404');

        // Rev speedometer needle on load to 404 limit and keep it stable
        const obj = { value: 0 };
        const tl = gsap.to(obj, {
            value: 404,
            duration: 1.6,
            ease: "power3.out",
            onUpdate: () => setSpeed(Math.round(obj.value))
        });

        return () => {
            tl.kill();
        };
    }, []);

    // Speedometer range 0 to 450. Map to angle -120 to +120 degrees
    const needleAngle = -120 + (speed / 450) * 240;

    return (
        <div className="not-found-page">
            <div className="tyre-tracks" />
            <div className="not-found-content">
                
                {/* GLOWING SPEEDOMETER */}
                <div className="not-found-dial-wrapper">
                    <div className="dial-glow-ring" />
                    
                    <div className="gauge-outer speedometer-gauge" style={{ width: '240px', height: '240px', position: 'relative' }}>
                        <div className="gauge-dial">
                            {/* Dial Tick Marks */}
                            <svg width="220" height="220" viewBox="0 0 220 220" className="gauge-svg">
                                <circle cx="110" cy="110" r="95" stroke="#1e293b" strokeWidth="6" fill="none" strokeDasharray="447 150" strokeDashoffset="142" />
                                <path d="M 177 177 A 95 95 0 0 0 205 110" stroke="var(--primary)" strokeWidth="6" fill="none" />
                                
                                {/* Numbers around the dial */}
                                {[0, 100, 200, 300, 400, 450].map((num, i) => {
                                    const angle = -120 + i * 48;
                                    const r = 78;
                                    const x = 110 + r * Math.cos((angle - 90) * Math.PI / 180);
                                    const y = 110 + r * Math.sin((angle - 90) * Math.PI / 180);
                                    return (
                                        <text key={num} x={x} y={y} textAnchor="middle" alignmentBaseline="middle" className={`gauge-num ${num >= 400 ? 'redline-text' : ''}`} style={{ fontSize: '11px', fontWeight: '800' }}>
                                            {num}
                                        </text>
                                    );
                                })}
                            </svg>

                            <div className="gauge-info" style={{ top: '35px' }}>
                                <span className="gauge-value" style={{ fontSize: '2.5rem', color: 'var(--primary)', textShadow: '0 0 15px rgba(249,115,22,0.4)' }}>{speed}</span>
                                <span className="gauge-unit" style={{ fontSize: '0.65rem', letterSpacing: '0.1em' }}>ERR CODE / MPH</span>
                            </div>

                            {/* Pointer Needle */}
                            <div 
                                className="gauge-needle" 
                                style={{ 
                                    height: '80px', 
                                    top: '30px', 
                                    left: 'calc(50% - 1.5px)', 
                                    transform: `rotate(${needleAngle}deg)`,
                                    transformOrigin: '50% 100%' 
                                }} 
                            />
                            <div className="gauge-center-cap" style={{ width: '18px', height: '18px' }} />
                        </div>
                    </div>
                </div>

                <div className="fault-indicator">
                    <ShieldAlert size={16} />
                    SYSTEM EXTREMUM: NAV ERROR
                </div>

                <h1 className="not-found-code-badge">OUT OF BOUNDS</h1>
                <p className="not-found-text">
                    You have driven off the mapped navigation grid! Your engine peaked at 404 MPH. Let's recalculate your route and get you back into the fast lane.
                </p>

                <div className="not-found-actions">
                    <button className="btn-ignite" onClick={() => navigate('/')}>
                        <RotateCcw size={18} />
                        Re-Ignite Engine
                    </button>
                    <button className="btn-garage" onClick={() => navigate('/shop')}>
                        <Wrench size={18} />
                        Enter Garage
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotFoundPage;
