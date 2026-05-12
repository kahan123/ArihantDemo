import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const Breadcrumb = ({ items = [] }) => {
    return (
        <nav className="breadcrumb" aria-label="Breadcrumb">
            <ol className="breadcrumb-list">
                <li className="breadcrumb-item">
                    <Link to="/" className="breadcrumb-link">Home</Link>
                </li>
                {items.map((item, index) => (
                    <li key={index} className="breadcrumb-item">
                        <ChevronRight size={14} className="breadcrumb-sep" />
                        {item.path ? (
                            <Link to={item.path} className="breadcrumb-link">{item.label}</Link>
                        ) : (
                            <span className="breadcrumb-current">{item.label}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
};

export default Breadcrumb;
