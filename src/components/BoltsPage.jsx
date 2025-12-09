import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import boltsImg from '../assets/category_bolts.png';

const BoltsPage = () => {
    const navigate = useNavigate();

    const subcategories = [
        { title: 'HEX', description: 'Standard Hex Head Bolts', image: boltsImg },
        { title: 'ALLEN', description: 'Socket Head Allen Bolts', image: boltsImg },
        { title: 'FLANGE', description: 'Hex Flange Bolts', image: boltsImg },
        { title: 'UBOLT', description: 'U-Bolts for Suspension', image: boltsImg },
    ];

    return (
        <div className="landing-page">
            <Navbar />

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px' }}>
                <div className="categories-header" style={{ width: '100%', maxWidth: '1280px', padding: '0 2rem', position: 'relative', justifyContent: 'center', display: 'flex', alignItems: 'center' }}>
                    <button className="nav-btn" onClick={() => navigate('/shop')} style={{ position: 'absolute', left: '2rem' }}>
                        <ArrowLeft className="arrow-icon" />
                    </button>
                    <h2 style={{ margin: 0 }}>Bolts Categories</h2>
                </div>

                <div className="categories-grid">
                    {subcategories.map((sub, index) => (
                        <div
                            key={index}
                            className="category-card"
                            onClick={() => {
                                const slug = sub.title.toLowerCase();
                                navigate(`/bolts/${slug}`);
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

export default BoltsPage;
