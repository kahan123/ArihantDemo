import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAllProducts } from '../data/catalog';
import { formatPriceShort } from '../utils/helpers';

const SearchOverlay = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const inputRef = useRef(null);
    const navigate = useNavigate();
    const allProducts = useRef(getAllProducts());

    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
        if (!isOpen) setQuery('');
    }, [isOpen]);

    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            return;
        }
        const q = query.toLowerCase();
        const filtered = allProducts.current.filter(p =>
            p.size.toLowerCase().includes(q) ||
            p.part_no.toLowerCase().includes(q) ||
            p.subcategoryTitle.toLowerCase().includes(q) ||
            p.categoryTitle.toLowerCase().includes(q)
        ).slice(0, 8);
        setResults(filtered);
    }, [query]);

    const handleSelect = (product) => {
        navigate(`/${product.categorySlug}/${product.subcategorySlug}`);
        onClose();
    };

    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Escape') onClose();
    }, [onClose]);

    useEffect(() => {
        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    return (
        <div className="search-overlay" onClick={onClose}>
            <div className="search-overlay-content" onClick={e => e.stopPropagation()}>
                <div className="search-overlay-input-wrap">
                    <Search size={20} className="search-overlay-icon" />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search parts, sizes, part numbers..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="search-overlay-input"
                    />
                    <button className="search-overlay-close" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                {results.length > 0 && (
                    <div className="search-results">
                        {results.map((product, i) => (
                            <button
                                key={`${product.part_no}-${i}`}
                                className="search-result-item"
                                onClick={() => handleSelect(product)}
                            >
                                <img src={product.image} alt="" className="search-result-img" />
                                <div className="search-result-info">
                                    <span className="search-result-name">{product.size}</span>
                                    <span className="search-result-meta">
                                        {product.subcategoryTitle} · {product.categoryTitle} · {formatPriceShort(product.price)}
                                    </span>
                                </div>
                                <ArrowRight size={16} className="search-result-arrow" />
                            </button>
                        ))}
                    </div>
                )}

                {query.trim() && results.length === 0 && (
                    <div className="search-no-results">
                        <p>No products found for "<strong>{query}</strong>"</p>
                        <span>Try searching by part number, size, or category name</span>
                    </div>
                )}

                {!query.trim() && (
                    <div className="search-suggestions">
                        <p className="search-suggestions-title">Popular searches</p>
                        <div className="search-suggestions-tags">
                            {['MSWDC', 'T-Bolt', 'Oil Filter', 'Exhaust', 'V-Band', 'M8 Bolt'].map(tag => (
                                <button key={tag} className="search-tag" onClick={() => setQuery(tag)}>
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchOverlay;
