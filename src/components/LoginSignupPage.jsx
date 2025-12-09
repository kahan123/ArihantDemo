import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User } from 'lucide-react';

const LoginSignupPage = () => {
    const [isSignUp, setIsSignUp] = useState(false);
    const navigate = useNavigate();

    return (
        <div className="auth-page-wrapper">
            <div className={`auth-container-custom ${isSignUp ? "right-panel-active" : ""}`} id="container">
                {/* Sign Up Container */}
                <div className="form-container sign-up-container" style={{ display: isSignUp ? (window.innerWidth <= 768 ? 'block' : undefined) : (window.innerWidth <= 768 ? 'none' : undefined) }}>
                    <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
                        <h1>Create Account</h1>
                        <div className="social-container">
                            <a href="#" className="social"><i className="fab fa-facebook-f"></i></a>
                            <a href="#" className="social"><i className="fab fa-google-plus-g"></i></a>
                            <a href="#" className="social"><i className="fab fa-linkedin-in"></i></a>
                        </div>
                        <span>or use your email for registration</span>
                        <div className="input-group">
                            <User size={18} className="icon" />
                            <input type="text" placeholder="Name" />
                        </div>
                        <div className="input-group">
                            <Mail size={18} className="icon" />
                            <input type="email" placeholder="Email" />
                        </div>
                        <div className="input-group">
                            <Lock size={18} className="icon" />
                            <input type="password" placeholder="Password" />
                        </div>
                        <button className="submit-btn" onClick={() => { }}>Sign Up</button>
                    </form>
                </div>

                {/* Sign In Container */}
                <div className="form-container sign-in-container" style={{ display: !isSignUp ? (window.innerWidth <= 768 ? 'block' : undefined) : (window.innerWidth <= 768 ? 'none' : undefined) }}>
                    <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
                        <h1>Sign in</h1>
                        <div className="social-container">
                            <a href="#" className="social"><i className="fab fa-facebook-f"></i></a>
                            <a href="#" className="social"><i className="fab fa-google-plus-g"></i></a>
                            <a href="#" className="social"><i className="fab fa-linkedin-in"></i></a>
                        </div>
                        <span>or use your account</span>
                        <div className="input-group">
                            <Mail size={18} className="icon" />
                            <input type="email" placeholder="Email" />
                        </div>
                        <div className="input-group">
                            <Lock size={18} className="icon" />
                            <input type="password" placeholder="Password" />
                        </div>
                        <a href="#">Forgot your password?</a>
                        <button className="submit-btn" onClick={() => { }}>Sign In</button>
                    </form>
                </div>

                {/* Overlay Container */}
                <div className="overlay-container">
                    <div className="overlay">
                        <div className="overlay-panel overlay-left">
                            <h1>Welcome Back!</h1>
                            <p>To keep connected with us please login with your personal info</p>
                            <button className="ghost" onClick={() => setIsSignUp(false)}>Sign In</button>
                        </div>
                        <div className="overlay-panel overlay-right">
                            <h1>Hello, Friend!</h1>
                            <p>Enter your personal details and start your journey with us</p>
                            <button className="ghost" onClick={() => setIsSignUp(true)}>Sign Up</button>
                        </div>
                    </div>
                </div>
            </div>



            {/* Mobile Toggle Link */}
            <div className="mobile-toggle">
                {isSignUp ? (
                    <p className="text-gray-600">Already have an account? <span onClick={() => setIsSignUp(false)} style={{ color: '#F97316', fontWeight: 'bold', cursor: 'pointer' }}>Sign In</span></p>
                ) : (
                    <p className="text-gray-600">Don't have an account? <span onClick={() => setIsSignUp(true)} style={{ color: '#F97316', fontWeight: 'bold', cursor: 'pointer' }}>Sign Up</span></p>
                )}
            </div>
        </div>
    );
};

export default LoginSignupPage;
