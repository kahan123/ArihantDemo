import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Facebook, Chrome, Linkedin, ArrowRight, Activity, Zap, Eye, EyeOff } from 'lucide-react';
import { setPageTitle } from '../utils/helpers';
import { useToast } from '../context/ToastContext';
import gsap from 'gsap';

const LoginSignupPage = () => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [rpmValue, setRpmValue] = useState(1200);
    const [isCranking, setIsCranking] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();
    const { addToast } = useToast();

    useEffect(() => {
        setPageTitle(isSignUp ? 'Launch Journey' : 'Cabin Access');
    }, [isSignUp]);

    // Animate RPM Gauge based on mode and typing activity
    useEffect(() => {
        let targetRpm = isSignUp ? 6800 : 1200; // Launch mode (Signup) vs Cruise mode (Login)
        
        // Add boost/rev based on inputs being filled
        if (email.length > 0) targetRpm += 500;
        if (password.length > 0) targetRpm += 500;
        if (isSignUp && name.length > 0) targetRpm += 400;

        const obj = { value: rpmValue };
        gsap.to(obj, {
            value: targetRpm,
            duration: 0.8,
            ease: "back.out(1.5)",
            onUpdate: () => setRpmValue(Math.round(obj.value))
        });
    }, [isSignUp, email, password, name]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsCranking(true);
        addToast('Initiating Ignition... Cranking Engine!', 'info');

        // Epic Cranking animation sequence
        const obj = { value: rpmValue };
        const tl = gsap.timeline({
            onComplete: () => {
                setIsCranking(false);
                addToast(isSignUp ? 'Engine Started! Welcome aboard.' : 'Cabin Secured! Ignition authorized.', 'success');
                setTimeout(() => navigate('/'), 800);
            }
        });

        // Needles bounces wildly during cranking
        tl.to(obj, { value: 300, duration: 0.15, onUpdate: () => setRpmValue(Math.round(obj.value)) })
          .to(obj, { value: 2500, duration: 0.1, onUpdate: () => setRpmValue(Math.round(obj.value)) })
          .to(obj, { value: 500, duration: 0.15, onUpdate: () => setRpmValue(Math.round(obj.value)) })
          .to(obj, { value: 8500, duration: 0.3, ease: "power4.in", onUpdate: () => setRpmValue(Math.round(obj.value)) });
    };

    // Calculate rotation angles for needles
    // Range 0 - 8000 RPM maps to -120 to +120 degrees
    const rpmAngle = -120 + (rpmValue / 8000) * 240;
    // Map boost based on input filling (ranges 0 to 30 Psi)
    const boostPsi = Math.min(30, Math.floor((email.length + password.length) * 2.5));
    const boostAngle = -120 + (boostPsi / 30) * 240;

    return (
        <div className="cockpit-auth-wrapper">
            <div className="cockpit-grid">
                
                {/* LEFT SIDE: COCKPIT INSTRUMENT PANEL */}
                <div className="cockpit-instrument-panel">
                    <div className="cockpit-carbon-texture" />
                    
                    <div className="panel-hud">
                        <span className="hud-label">ARIHANT PERFORMANCE DRIVER CLUSTER</span>
                        <div className="hud-line" />
                    </div>

                    <div className="gauges-container">
                        {/* MAIN TACHOMETER (RPM) */}
                        <div className="gauge-outer tachometer-gauge">
                            <div className="gauge-dial">
                                {/* SVG Tick marks */}
                                <svg width="180" height="180" viewBox="0 0 180 180" className="gauge-svg">
                                    <circle cx="90" cy="90" r="80" stroke="#1e293b" strokeWidth="6" fill="none" strokeDasharray="376 125" strokeDashoffset="120" />
                                    {/* Redline Arc */}
                                    <path d="M 146.5 146.5 A 80 80 0 0 0 170 90" stroke="var(--primary)" strokeWidth="6" fill="none" />
                                    
                                    {/* Ticks & Numbers */}
                                    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
                                        const angle = -120 + num * 30;
                                        const r = 68;
                                        const x = 90 + r * Math.cos((angle - 90) * Math.PI / 180);
                                        const y = 90 + r * Math.sin((angle - 90) * Math.PI / 180);
                                        return (
                                            <text key={num} x={x} y={y} textAnchor="middle" alignmentBaseline="middle" className={`gauge-num ${num >= 6 ? 'redline-text' : ''}`}>
                                                {num}
                                            </text>
                                        );
                                    })}
                                </svg>

                                <div className="gauge-info">
                                    <span className="gauge-value">{rpmValue}</span>
                                    <span className="gauge-unit">RPM x1000</span>
                                </div>

                                {/* Tachometer Needle */}
                                <div 
                                    className={`gauge-needle rpm-needle ${isSignUp ? 'redline-vibrate' : ''}`}
                                    style={{ transform: `rotate(${rpmAngle}deg)` }}
                                />
                                <div className="gauge-center-cap" />
                            </div>
                        </div>

                        {/* SECONDARY BOOST GAUGE */}
                        <div className="gauge-outer boost-gauge">
                            <div className="gauge-dial small">
                                <svg width="120" height="120" viewBox="0 0 120 120" className="gauge-svg">
                                    <circle cx="60" cy="60" r="50" stroke="#1e293b" strokeWidth="4" fill="none" strokeDasharray="250 80" strokeDashoffset="80" />
                                    {[0, 10, 20, 30].map((num, i) => {
                                        const angle = -120 + i * 80;
                                        const r = 40;
                                        const x = 60 + r * Math.cos((angle - 90) * Math.PI / 180);
                                        const y = 60 + r * Math.sin((angle - 90) * Math.PI / 180);
                                        return (
                                            <text key={num} x={x} y={y} textAnchor="middle" alignmentBaseline="middle" className="gauge-num small">
                                                {num}
                                            </text>
                                        );
                                    })}
                                </svg>
                                
                                <div className="gauge-info small">
                                    <span className="gauge-value small">{boostPsi}</span>
                                    <span className="gauge-unit small">BOOST PSI</span>
                                </div>

                                <div 
                                    className="gauge-needle boost-needle"
                                    style={{ transform: `rotate(${boostAngle}deg)` }}
                                />
                                <div className="gauge-center-cap small" />
                            </div>
                        </div>
                    </div>

                    {/* STATUS INDICATOR WARNING LIGHTS */}
                    <div className="dashboard-status-lights">
                        <div className={`status-bulb email-bulb ${email.length === 0 || !email.includes('@') ? 'active-warning' : 'active-ok'}`}>
                            <span className="bulb-icon">✉</span>
                            <span className="bulb-label">EMAIL CHECK</span>
                        </div>
                        <div className={`status-bulb pass-bulb ${password.length < 6 ? 'active-danger' : 'active-ok'}`}>
                            <span className="bulb-icon">⚙</span>
                            <span className="bulb-label">SECURE CHECK</span>
                        </div>
                        <div className={`status-bulb launch-bulb ${isSignUp ? 'active-sport' : ''}`}>
                            <span className="bulb-icon">⚡</span>
                            <span className="bulb-label">LAUNCH MODE</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE: DASHBOARD CENTER CONSOLE (FORM PANEL) */}
                <div className="cockpit-console-panel">
                    <div className="console-brushed-metal" />
                    
                    {/* GEAR SHIFTER MODE SELECTOR */}
                    <div className="gear-shifter-container">
                        <span className="shifter-label">IGNITION SELECTOR</span>
                        <div className="shifter-gate">
                            <button 
                                type="button"
                                className={`shifter-mode ${!isSignUp ? 'engaged' : ''}`}
                                onClick={() => setIsSignUp(false)}
                            >
                                <span className="shifter-letter">D</span>
                                <span className="shifter-text">DRIVE (Login)</span>
                            </button>
                            
                            <div className="shifter-channel">
                                <div className={`shifter-knob-fluid ${isSignUp ? 'shifted-right' : ''}`} />
                            </div>

                            <button 
                                type="button"
                                className={`shifter-mode ${isSignUp ? 'engaged sport' : ''}`}
                                onClick={() => setIsSignUp(true)}
                            >
                                <span className="shifter-letter">S</span>
                                <span className="shifter-text">SPORT (Signup)</span>
                            </button>
                        </div>
                    </div>

                    {/* DYNAMIC FORM SHELL */}
                    <div className="auth-card-body">
                        <div className="form-title-block">
                            <h2>ARIHANT ACCESS CONSOLE</h2>
                            <p>Verify security credentials to activate dashboard systems.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="console-auth-form">
                             {/* Keep name field structurally rendered with a constant height to prevent layout shifts */}
                             <div className="console-input-group" style={{ 
                                 opacity: isSignUp ? 1 : 0, 
                                 pointerEvents: isSignUp ? 'auto' : 'none', 
                                 visibility: isSignUp ? 'visible' : 'hidden', 
                                 marginBottom: '1.25rem',
                                 transition: 'opacity 0.3s ease, transform 0.3s ease',
                                 transform: isSignUp ? 'translateY(0)' : 'translateY(-5px)'
                             }}>
                                <label>PILOT FULL NAME</label>
                                <div className="input-field-wrap">
                                    <User size={16} className="input-icon" />
                                    <input 
                                        type="text" 
                                        placeholder="John Doe" 
                                        required={isSignUp} 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="console-input-group">
                                <label>REGISTRATION EMAIL</label>
                                <div className="input-field-wrap">
                                    <Mail size={16} className="input-icon" />
                                    <input 
                                        type="email" 
                                        placeholder="pilot@arihant.com" 
                                        required 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="console-input-group">
                                <label>AUTHENTICATION CODE</label>
                                <div className="input-field-wrap">
                                    <Lock size={16} className="input-icon" />
                                    <input 
                                        type={showPassword ? "text" : "password"} 
                                        placeholder="••••••••" 
                                        required 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        style={{ flex: 1, paddingRight: '0.5rem' }}
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--text-secondary)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '0.25rem',
                                            transition: 'color 0.2s ease',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            {/* Forgot password link is structurally preserved with opacity control to prevent button jumping */}
                            <div className="forgot-paddock-wrap" style={{
                                opacity: !isSignUp ? 1 : 0,
                                pointerEvents: !isSignUp ? 'auto' : 'none',
                                visibility: !isSignUp ? 'visible' : 'hidden',
                                transition: 'opacity 0.3s ease',
                                height: '20px',
                                marginTop: '0.25rem'
                            }}>
                                <a href="#" className="forgot-link">Forgot Ignition Key?</a>
                            </div>

                            {/* ENGINE START BUTTON */}
                            <div className="engine-start-container">
                                <button 
                                    type="submit" 
                                    className={`engine-start-btn ${isCranking ? 'cranking' : ''}`}
                                    disabled={isCranking}
                                >
                                    <div className="start-ring" />
                                    <div className="start-face">
                                        <Zap size={22} className="start-icon" fill="currentColor" />
                                        <span>{isCranking ? 'CRANKING' : 'ENGINE START'}</span>
                                    </div>
                                </button>
                                <span className="start-hint-text">HOLD BRAKE PEDAL AND PRESS TO LAUNCH</span>
                            </div>
                        </form>
                    </div>

                    {/* Social Network Access */}
                    <div className="console-social-block">
                        <span className="social-divider-text">OR SIGN IN WITH PILOT CHANNELS</span>
                        <div className="console-socials-grid">
                            <button className="social-console-btn" onClick={() => addToast('Google sync pending...', 'info')}><Chrome size={16} /> Google</button>
                            <button className="social-console-btn" onClick={() => addToast('Facebook sync pending...', 'info')}><Facebook size={16} /> Facebook</button>
                            <button className="social-console-btn" onClick={() => addToast('LinkedIn sync pending...', 'info')}><Linkedin size={16} /> LinkedIn</button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default LoginSignupPage;
