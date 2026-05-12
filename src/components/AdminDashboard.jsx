import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Users, ClipboardList, AlertTriangle, TrendingUp, Package, Check, RefreshCw, Mail, MessageSquare } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import { setPageTitle, formatPriceShort } from '../utils/helpers';

const initialOrders = [
    { id: 'ORD-5819', client: 'Mahindra Logistics Ltd', items: 'Self Locking T-Bolt Clamps (x200)', total: 64000, date: '2026-05-12', status: 'Pending' },
    { id: 'ORD-5722', client: 'Automotive Plaza', items: 'Hex Head Bolts M12 (x500)', total: 18500, date: '2026-05-11', status: 'Shipped' },
    { id: 'ORD-5690', client: 'Ravi Mechanics Workshop', items: 'Oil Filter Standard (x10)', total: 4500, date: '2026-05-10', status: 'Delivered' },
    { id: 'ORD-5544', client: 'Apex Parts Distributors', items: 'Radiator Hoses Model-T (x50)', total: 32000, date: '2026-05-08', status: 'Delivered' },
    { id: 'ORD-5412', client: 'Balaji Motors', items: 'Custom Brand Emblems (x100)', total: 25000, date: '2026-05-06', status: 'Pending' }
];

const initialInventory = [
    { part_no: 'MSWDC-001', name: 'Mild Steel Worm Drive Clamp 8-12mm', stock: 12, threshold: 20, price: 12.50 },
    { part_no: 'SLTB-005', name: 'Self Locking T-Bolt Clamp 40-43mm', stock: 154, threshold: 30, price: 320.00 },
    { part_no: 'HEX-102', name: 'Hex Bolt M10x50 High Tensile', stock: 8, threshold: 50, price: 18.00 },
    { part_no: 'OIL-901', name: 'Heavy Duty Spin-On Oil Filter', stock: 45, threshold: 15, price: 450.00 },
    { part_no: 'RADIATOR-03', name: 'Silicone Radiator Bypass Hose', stock: 3, threshold: 10, price: 640.00 },
    { part_no: 'EMBLEM-09', name: 'Chrome Brand Emblem Universal', stock: 89, threshold: 25, price: 250.00 }
];

const mockEnquiries = [
    { id: 1, name: 'Suresh Raina', company: 'Raina Garage', email: 'suresh@rainagarage.com', message: 'Looking for a bulk quote on Stainless Steel Worm Drive Clamps (1000 units). Please email catalog.' },
    { id: 2, name: 'Megha Sharma', company: 'Tata Fleet Care', email: 'megha@tatafleet.com', message: 'Do you supply customized U-Bolts for heavy-duty commercial truck leaf springs?' }
];

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [orders, setOrders] = useState(initialOrders);
    const [inventory, setInventory] = useState(initialInventory);
    const [enquiries, setEnquiries] = useState(mockEnquiries);

    useEffect(() => {
        setPageTitle('Admin Analytics Panel');
    }, []);

    const handleUpdateStatus = (orderId, newStatus) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    };

    const handleRestock = (partNo) => {
        setInventory(prev => prev.map(item => item.part_no === partNo ? { ...item, stock: item.stock + 100 } : item));
    };

    const lowStockItems = inventory.filter(item => item.stock <= item.threshold);
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);

    return (
        <div className="landing-page light-theme">
            <Navbar />
            <div className="page-container admin-dashboard-page">
                <div className="admin-page-header">
                    <div>
                        <span className="admin-badge">B2B Portal</span>
                        <h1>Arihant Business Analytics</h1>
                        <p>Real-time control panel for orders, stock thresholds, and client inquiries.</p>
                    </div>
                    <div className="admin-header-actions">
                        <button className="btn-secondary refresh-btn" onClick={() => window.location.reload()}>
                            <RefreshCw size={16} /> Refresh Analytics
                        </button>
                    </div>
                </div>

                {/* Dashboard Tabs */}
                <div className="admin-nav-tabs">
                    <button 
                        className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        <BarChart3 size={18} /> Overview
                    </button>
                    <button 
                        className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        <ClipboardList size={18} /> Order Queue ({orders.filter(o => o.status === 'Pending').length} Alert)
                    </button>
                    <button 
                        className={`admin-tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
                        onClick={() => setActiveTab('inventory')}
                    >
                        <Package size={18} /> Inventory Monitor ({lowStockItems.length} Low)
                    </button>
                    <button 
                        className={`admin-tab-btn ${activeTab === 'enquiries' ? 'active' : ''}`}
                        onClick={() => setActiveTab('enquiries')}
                    >
                        <Mail size={18} /> B2B Enquiries ({enquiries.length})
                    </button>
                </div>

                {/* Tab Contents */}
                <div className="admin-tab-content">
                    {activeTab === 'overview' && (
                        <div className="admin-overview-grid animate-fade-in">
                            {/* KPI Cards */}
                            <div className="kpi-row">
                                <div className="kpi-card">
                                    <div className="kpi-icon sales"><TrendingUp size={24} /></div>
                                    <div className="kpi-details">
                                        <span className="kpi-label">Sales Volume</span>
                                        <h3>{formatPriceShort(totalSales)}</h3>
                                        <span className="kpi-trend">+14.2% this week</span>
                                    </div>
                                </div>
                                <div className="kpi-card">
                                    <div className="kpi-icon orders"><ClipboardList size={24} /></div>
                                    <div className="kpi-details">
                                        <span className="kpi-label">B2B Orders</span>
                                        <h3>{orders.length}</h3>
                                        <span className="kpi-trend">{orders.filter(o => o.status === 'Pending').length} Pending Fulfillment</span>
                                    </div>
                                </div>
                                <div className="kpi-card">
                                    <div className="kpi-icon users"><Users size={24} /></div>
                                    <div className="kpi-details">
                                        <span className="kpi-label">Active Buyers</span>
                                        <h3>482</h3>
                                        <span className="kpi-trend">+24 new garages this month</span>
                                    </div>
                                </div>
                                <div className="kpi-card">
                                    <div className="kpi-icon warning"><AlertTriangle size={24} /></div>
                                    <div className="kpi-details">
                                        <span className="kpi-label">Stock Warnings</span>
                                        <h3 className={lowStockItems.length > 0 ? 'alert-text' : ''}>{lowStockItems.length}</h3>
                                        <span className="kpi-trend">Items under threshold limit</span>
                                    </div>
                                </div>
                            </div>

                            {/* Charts & Analytics Visuals */}
                            <div className="analytics-visuals">
                                <div className="visual-card main-chart-card">
                                    <h3>B2B Revenue Overview</h3>
                                    <p className="visual-subtitle">Monthly sales breakdown in INR</p>
                                    <div className="svg-chart-container">
                                        {/* Premium SVG Bar Chart */}
                                        <svg viewBox="0 0 600 240" className="svg-chart">
                                            {/* Grids */}
                                            <line x1="40" y1="40" x2="560" y2="40" stroke="#f1f5f9" strokeWidth="1" />
                                            <line x1="40" y1="100" x2="560" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                                            <line x1="40" y1="160" x2="560" y2="160" stroke="#f1f5f9" strokeWidth="1" />
                                            <line x1="40" y1="220" x2="560" y2="220" stroke="#e2e8f0" strokeWidth="1.5" />

                                            {/* Bars */}
                                            {[
                                                { label: 'Jan', val: 120, sales: '₹1.2L' },
                                                { label: 'Feb', val: 140, sales: '₹1.4L' },
                                                { label: 'Mar', val: 190, sales: '₹1.9L' },
                                                { label: 'Apr', val: 165, sales: '₹1.65L' },
                                                { label: 'May', val: 215, sales: '₹2.15L' }
                                            ].map((bar, i) => {
                                                const x = 90 + i * 100;
                                                const height = bar.val;
                                                const y = 220 - height;
                                                return (
                                                    <g key={i} className="chart-bar-group">
                                                        <rect 
                                                            x={x} 
                                                            y={y} 
                                                            width="36" 
                                                            height={height} 
                                                            rx="4" 
                                                            fill="url(#barGradient)" 
                                                        />
                                                        <text x={x + 18} y={y - 8} textAnchor="middle" className="chart-val">{bar.sales}</text>
                                                        <text x={x + 18} y="238" textAnchor="middle" className="chart-lbl">{bar.label}</text>
                                                    </g>
                                                );
                                            })}

                                            {/* Gradient definitions */}
                                            <defs>
                                                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="var(--primary)" />
                                                    <stop offset="100%" stopColor="#EA580C" />
                                                </linearGradient>
                                            </defs>
                                        </svg>
                                    </div>
                                </div>

                                <div className="visual-card distribution-card">
                                    <h3>Category Sales Split</h3>
                                    <p className="visual-subtitle">Percentage volume generated</p>
                                    <div className="sales-split-list">
                                        {[
                                            { name: 'Clamps & Connectors', pct: 45, color: '#F97316' },
                                            { name: 'Premium Fasteners (Bolts)', pct: 25, color: '#3B82F6' },
                                            { name: 'Radiator & Exhaust Hoses', pct: 15, color: '#10B981' },
                                            { name: 'Oil & Fuel Filtration', pct: 15, color: '#8B5CF6' }
                                        ].map((item, i) => (
                                            <div key={i} className="split-item">
                                                <div className="split-info">
                                                    <span className="split-dot" style={{ backgroundColor: item.color }} />
                                                    <span className="split-name">{item.name}</span>
                                                    <span className="split-pct">{item.pct}%</span>
                                                </div>
                                                <div className="split-bar-bg">
                                                    <div className="split-bar-fill" style={{ width: `${item.pct}%`, backgroundColor: item.color }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div className="admin-orders-list animate-fade-in">
                            <div className="table-card">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Corporate Buyer</th>
                                            <th>Components Purchased</th>
                                            <th>Order Value</th>
                                            <th>Date Received</th>
                                            <th>Fulfillment Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((o) => (
                                            <tr key={o.id}>
                                                <td className="order-id">{o.id}</td>
                                                <td className="order-client">{o.client}</td>
                                                <td className="order-items">{o.items}</td>
                                                <td className="order-total">{formatPriceShort(o.total)}</td>
                                                <td className="order-date">{o.date}</td>
                                                <td>
                                                    <span className={`status-pill ${o.status.toLowerCase()}`}>
                                                        {o.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="table-action-row">
                                                        {o.status === 'Pending' && (
                                                            <button 
                                                                className="action-btn ship-btn" 
                                                                onClick={() => handleUpdateStatus(o.id, 'Shipped')}
                                                                title="Mark as Shipped"
                                                            >
                                                                <RefreshCw size={14} /> Ship
                                                            </button>
                                                        )}
                                                        {o.status === 'Shipped' && (
                                                            <button 
                                                                className="action-btn deliver-btn" 
                                                                onClick={() => handleUpdateStatus(o.id, 'Delivered')}
                                                                title="Mark as Delivered"
                                                            >
                                                                <Check size={14} /> Complete
                                                            </button>
                                                        )}
                                                        {o.status === 'Delivered' && (
                                                            <span className="action-completed"><Check size={14} /> Completed</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'inventory' && (
                        <div className="admin-inventory-list animate-fade-in">
                            <div className="table-card">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Part Number</th>
                                            <th>Component Specification</th>
                                            <th>Wholesale Price</th>
                                            <th>Threshold Alert</th>
                                            <th>Current Stock Count</th>
                                            <th>Inventory Status</th>
                                            <th>Restock Utility</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {inventory.map((item) => {
                                            const isLow = item.stock <= item.threshold;
                                            return (
                                                <tr key={item.part_no}>
                                                    <td className="inv-part">{item.part_no}</td>
                                                    <td className="inv-name">{item.name}</td>
                                                    <td className="inv-price">{formatPriceShort(item.price)}</td>
                                                    <td className="inv-threshold">{item.threshold} units</td>
                                                    <td className={`inv-stock ${isLow ? 'low-stock-count' : ''}`}>
                                                        {item.stock}
                                                    </td>
                                                    <td>
                                                        <span className={`status-pill ${isLow ? 'danger' : 'success'}`}>
                                                            {isLow ? 'Low Stock Warning' : 'Healthy Stock'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button 
                                                            className="action-btn restock-btn" 
                                                            onClick={() => handleRestock(item.part_no)}
                                                        >
                                                            <RefreshCw size={12} /> Restock (+100)
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'enquiries' && (
                        <div className="admin-enquiries-list animate-fade-in">
                            <div className="enquiries-grid">
                                {enquiries.map((enq) => (
                                    <div key={enq.id} className="enquiry-card">
                                        <div className="enq-header">
                                            <div className="enq-icon-wrap"><MessageSquare size={18} /></div>
                                            <div>
                                                <h3>{enq.name}</h3>
                                                <span className="enq-company">{enq.company} — {enq.email}</span>
                                            </div>
                                        </div>
                                        <p className="enq-msg">"{enq.message}"</p>
                                        <div className="enq-footer">
                                            <button 
                                                className="btn-primary reply-btn" 
                                                onClick={() => alert(`Replying directly to B2B Partner: ${enq.email}`)}
                                            >
                                                Send Quotation
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AdminDashboard;
