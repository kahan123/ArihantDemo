import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { setPageTitle } from '../utils/helpers';

const NotFoundPage = () => {
    const navigate = useNavigate();

    useEffect(() => {
        setPageTitle('Page Not Found');
    }, []);

    return (
        <div className="not-found-page">
            <div className="not-found-content">
                <h1 className="not-found-code">404</h1>
                <h2 className="not-found-title">Page Not Found</h2>
                <p className="not-found-text">
                    The page you're looking for doesn't exist or has been moved.
                    Let's get you back on track.
                </p>
                <div className="not-found-actions">
                    <button className="btn-primary" onClick={() => navigate('/')}>
                        <Home size={18} />
                        Go Home
                    </button>
                    <button className="btn-secondary" onClick={() => navigate('/shop')}>
                        <Search size={18} />
                        Browse Shop
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotFoundPage;
