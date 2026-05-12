import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CheckCircle, AlertCircle, ArrowRight, Car } from 'lucide-react';
import { catalog } from '../data/catalog';

const vehicleData = {
    'Maruti Suzuki': {
        Swift: ['mswdc', 'hex', 'oil', 'radiator', 'emblem'],
        Baleno: ['mswdc', 'allen', 'air', 'hose', 'decal'],
        Brezza: ['sltb', 'flange', 'oil', 'exhaust', 'emblem'],
        Ertiga: ['tbolt', 'ubolt', 'fuel', 'radiator', 'custom']
    },
    'Tata Motors': {
        Nexon: ['vtb', 'hex', 'oil', 'exhaust', 'emblem'],
        Harrier: ['vtb', 'flange', 'air', 'radiator', 'custom'],
        Altroz: ['mswdc', 'allen', 'fuel', 'hose', 'decal'],
        Tiago: ['sltb', 'hex', 'oil', 'radiator', 'emblem']
    },
    'Mahindra': {
        Thar: ['tbolt', 'ubolt', 'oil', 'exhaust', 'emblem'],
        XUV700: ['vtb', 'flange', 'air', 'radiator', 'custom'],
        Scorpio: ['tbolt', 'ubolt', 'fuel', 'exhaust', 'emblem']
    },
    'Hyundai': {
        Creta: ['sltb', 'flange', 'oil', 'radiator', 'emblem'],
        i20: ['mswdc', 'allen', 'air', 'hose', 'decal'],
        Verna: ['vtb', 'hex', 'fuel', 'exhaust', 'custom']
    },
    'Honda': {
        City: ['mswdc', 'hex', 'oil', 'radiator', 'emblem'],
        Amaze: ['sltb', 'allen', 'air', 'hose', 'decal']
    }
};

const years = ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'];

const CompatibilityChecker = () => {
    const navigate = useNavigate();
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedMake, setSelectedMake] = useState('');
    const [selectedModel, setSelectedModel] = useState('');
    const [results, setResults] = useState(null);

    const makes = Object.keys(vehicleData);
    const models = selectedMake ? Object.keys(vehicleData[selectedMake]) : [];

    const handleMakeChange = (e) => {
        setSelectedMake(e.target.value);
        setSelectedModel('');
        setResults(null);
    };

    const handleModelChange = (e) => {
        setSelectedModel(e.target.value);
        setResults(null);
    };

    const handleCheck = (e) => {
        e.preventDefault();
        if (!selectedYear || !selectedMake || !selectedModel) return;

        const compatibleSlugs = vehicleData[selectedMake][selectedModel];
        const matchedParts = [];

        // Scan full catalog to collect matched subcategories
        for (const [parentSlug, parent] of Object.entries(catalog)) {
            parent.subcategories.forEach(sub => {
                if (compatibleSlugs.includes(sub.slug)) {
                    matchedParts.push({
                        parentSlug,
                        subSlug: sub.slug,
                        title: sub.fullTitle,
                        image: sub.image,
                        category: parent.title
                    });
                }
            });
        }

        setResults({
            vehicle: `${selectedYear} ${selectedMake} ${selectedModel}`,
            parts: matchedParts
        });
    };

    const handleClear = () => {
        setSelectedYear('');
        setSelectedMake('');
        setSelectedModel('');
        setResults(null);
    };

    return (
        <section className="compatibility-section">
            <div className="compatibility-container">
                <div className="compatibility-header">
                    <span className="comp-badge"><Car size={14} /> Smart Fitment</span>
                    <h2>Vehicle Compatibility Checker</h2>
                    <p>Enter your vehicle details below to instantly view 100% compatible precision auto parts and fittings.</p>
                </div>

                <div className="compatibility-card-wrap">
                    <form onSubmit={handleCheck} className="compatibility-form">
                        <div className="form-dropdown-group">
                            <div className="comp-field">
                                <label>Year</label>
                                <select 
                                    value={selectedYear} 
                                    onChange={(e) => { setSelectedYear(e.target.value); setResults(null); }}
                                    required
                                    className="comp-select"
                                >
                                    <option value="">Select Year</option>
                                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                            </div>

                            <div className="comp-field">
                                <label>Make</label>
                                <select 
                                    value={selectedMake} 
                                    onChange={handleMakeChange}
                                    required
                                    className="comp-select"
                                >
                                    <option value="">Select Make</option>
                                    {makes.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>

                            <div className="comp-field">
                                <label>Model</label>
                                <select 
                                    value={selectedModel} 
                                    onChange={handleModelChange}
                                    disabled={!selectedMake}
                                    required
                                    className="comp-select"
                                >
                                    <option value="">Select Model</option>
                                    {models.map(md => <option key={md} value={md}>{md}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="comp-actions">
                            <button type="submit" className="btn-primary comp-btn-check">
                                <Search size={18} /> Find Compatible Parts
                            </button>
                            {(selectedYear || selectedMake || selectedModel) && (
                                <button type="button" onClick={handleClear} className="btn-secondary comp-btn-reset">
                                    Clear
                                </button>
                            )}
                        </div>
                    </form>

                    {results && (
                        <div className="compatibility-results animate-fade-in">
                            <div className="results-alert success">
                                <CheckCircle size={20} className="alert-icon" />
                                <div>
                                    <h4>Fitment Guarantee Activated!</h4>
                                    <p>We found <strong>{results.parts.length} compatible product lines</strong> that are a direct factory fit for your <strong>{results.vehicle}</strong>.</p>
                                </div>
                            </div>

                            <div className="compatible-grid">
                                {results.parts.map((part, index) => (
                                    <div 
                                        key={index} 
                                        className="comp-part-card"
                                        onClick={() => navigate(`/shop/${part.parentSlug}/${part.subSlug}`)}
                                    >
                                        <div className="comp-part-img-wrap">
                                            <img src={part.image} alt={part.title} />
                                        </div>
                                        <div className="comp-part-details">
                                            <span className="comp-part-tag">{part.category}</span>
                                            <h3>{part.title}</h3>
                                            <span className="comp-part-action">
                                                View Fitment <ArrowRight size={12} />
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default CompatibilityChecker;
