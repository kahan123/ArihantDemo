import React from 'react';
import { Search, ShoppingCart, User, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logoImage from '../assets/LOGO.png';
import mswdcImg from '../assets/MSWDC.png';
import sltbImg from '../assets/SLTB.webp';
import sswdcImg from '../assets/SSWDC.png';
import tboltImg from '../assets/TBOLT.png';
import vbandImg from '../assets/VBAND.png';

const ClampsPage = () => {
    const navigate = useNavigate();

    const subcategories = [
        { title: 'MSWDC', description: 'Mild Steel Worm Drive Clamps', image: mswdcImg },
        { title: 'SLTB', description: 'Self Locking T-Bolt', image: sltbImg },
        { title: 'SSWD', description: 'Stainless Steel Worm Drive', image: sswdcImg },
        { title: 'TBOLT', description: 'T-Bolt Clamps', image: tboltImg },
        { title: 'VTB', description: 'V-Band T-Bolt', image: vbandImg },
    ];

    return (
        <div className="landing-page"> 
            <nav className="navbar">
                <div className="logo-section" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                    <img src={logoImage} alt="Arihant Automobiles" className="logo-img" />
                    <span className="logo-text">ARIHANT<br /><span className="logo-subtext">AUTOMOBILES</span></span>
                </div>

                <div className="nav-links">
                    <a href="#" onClick={() => navigate('/')}>Home</a>
                    <a href="#" className="active">Shop Parts</a>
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

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px' }}>
                <div className="categories-header">
                    <button className="nav-btn" onClick={() => navigate('/')} style={{ marginRight: '20px' }}>
                        <ArrowLeft className="arrow-icon" />
                    </button>
                    <h2>Clamps Categories</h2>
                </div>

                <div className="categories-grid">
                    {subcategories.map((sub, index) => (
                        <div
                            key={index}
                            className="category-card"
                            onClick={() => {
                                const slug = sub.title.toLowerCase();
                                navigate(`/clamps/${slug}`);
                            }}
                        >
                            <div className="card-image-wrapper">
                                <img src={sub.image} alt={sub.title} className="category-img" />
                            </div>
                            <h3>{sub.title}</h3>
                            <p style={{ textAlign: 'center', color: '#666', fontSize: '0.9rem', marginBottom: '1rem' }}>{sub.description}</p>
                            <button className="card-btn">
                                View Products
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ClampsPage;
