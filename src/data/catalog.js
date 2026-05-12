// Unified Product Catalog — Single Source of Truth
// Replaces: clamps_data.json, bolts_data.json, filters_data.json, pipes_data.json, logos_data.json
// Also replaces: categoryConfig in 5 product pages + subcategories in 5 category pages

import clampsImg from '../assets/category_clamps.png';
import boltsImg from '../assets/category_bolts.png';
import filtersImg from '../assets/category_filters.png';
import pipesImg from '../assets/category_pipes.png';
import logosImg from '../assets/category_logos.png';
import mswdcImg from '../assets/MSWDC.png';
import sltbImg from '../assets/SLTB.webp';
import sswdcImg from '../assets/SSWDC.png';
import tboltImg from '../assets/TBOLT.png';
import vbandImg from '../assets/VBAND.png';

import clampsData from './clamps_data.json';
import boltsData from './bolts_data.json';
import filtersData from './filters_data.json';
import pipesData from './pipes_data.json';
import logosData from './logos_data.json';

// Fix floating point prices in all data
const fixPrices = (data) => {
    const fixed = {};
    for (const key in data) {
        fixed[key] = data[key].map(item => ({
            ...item,
            price: Math.round(item.price * 100) / 100
        }));
    }
    return fixed;
};

const fixedClampsData = fixPrices(clampsData);
const fixedBoltsData = fixPrices(boltsData);
const fixedFiltersData = fixPrices(filtersData);
const fixedPipesData = fixPrices(pipesData);
const fixedLogosData = fixPrices(logosData);

// Main category definitions (top-level: Clamps, Bolts, Filters, Pipes, Logos)
export const categories = [
    { slug: 'clamps', title: 'Clamps', image: clampsImg, path: '/clamps' },
    { slug: 'bolts', title: 'Bolts', image: boltsImg, path: '/bolts' },
    { slug: 'filters', title: 'Filters', image: filtersImg, path: '/filters' },
    { slug: 'pipes', title: 'Pipes', image: pipesImg, path: '/pipes' },
    { slug: 'logos', title: 'Company Logos', image: logosImg, path: '/logos' },
];

// Full catalog: maps parentSlug -> { meta, subcategories }
export const catalog = {
    clamps: {
        title: 'Clamps',
        image: clampsImg,
        tagline: 'HEAVY DUTY CLAMPS',
        features: ['Genuine Parts', 'Fast Shipping', 'Warranty'],
        subcategories: [
            { slug: 'mswdc', title: 'MSWDC', fullTitle: 'Mild Steel Worm Drive Clamps', description: 'Durable mild steel clamps for general purpose applications.', image: mswdcImg, dataKey: 'MSWDC' },
            { slug: 'sltb', title: 'SLTB', fullTitle: 'Self Locking T-Bolt Clamps', description: 'High-strength self-locking clamps for vibration resistance.', image: sltbImg, dataKey: 'SLTB' },
            { slug: 'sswd', title: 'SSWD', fullTitle: 'Stainless Steel Worm Drive', description: 'Corrosion-resistant stainless steel clamps for marine and outdoor use.', image: sswdcImg, dataKey: 'SSWD' },
            { slug: 'tbolt', title: 'TBOLT', fullTitle: 'T-Bolt Clamps', description: 'Heavy-duty T-Bolt clamps for high-pressure connections.', image: tboltImg, dataKey: 'TBOLT' },
            { slug: 'vtb', title: 'VTB', fullTitle: 'V-Band T-Bolt Clamps', description: 'Premium V-Band clamps for exhaust systems and turbochargers.', image: vbandImg, dataKey: 'VTB' },
        ],
        data: fixedClampsData,
    },
    bolts: {
        title: 'Bolts',
        image: boltsImg,
        tagline: 'PREMIUM FASTENERS',
        features: ['High Tensile', 'Corrosion Resistant'],
        subcategories: [
            { slug: 'hex', title: 'HEX', fullTitle: 'Hex Head Bolts', description: 'Standard hex head bolts for general construction and automotive use.', image: boltsImg, dataKey: 'HEX' },
            { slug: 'allen', title: 'ALLEN', fullTitle: 'Allen (Socket) Bolts', description: 'High-strength socket head cap screws for precision applications.', image: boltsImg, dataKey: 'ALLEN' },
            { slug: 'flange', title: 'FLANGE', fullTitle: 'Flange Bolts', description: 'Bolts with an integrated washer for better load distribution.', image: boltsImg, dataKey: 'FLANGE' },
            { slug: 'ubolt', title: 'UBOLT', fullTitle: 'U-Bolts', description: 'Curved bolts used primarily for pipe work and suspension leaf springs.', image: boltsImg, dataKey: 'UBOLT' },
        ],
        data: fixedBoltsData,
    },
    filters: {
        title: 'Filters',
        image: filtersImg,
        tagline: 'PREMIUM FILTRATION',
        features: ['High Efficiency', 'Long Life'],
        subcategories: [
            { slug: 'oil', title: 'OIL', fullTitle: 'Oil Filters', description: 'High-efficiency oil filters to protect your engine from contaminants.', image: filtersImg, dataKey: 'OIL' },
            { slug: 'air', title: 'AIR', fullTitle: 'Air Filters', description: 'Clean air intake filters for optimal engine performance and longevity.', image: filtersImg, dataKey: 'AIR' },
            { slug: 'fuel', title: 'FUEL', fullTitle: 'Fuel Filters', description: 'Filters to ensure clean fuel delivery and protect injection systems.', image: filtersImg, dataKey: 'FUEL' },
        ],
        data: fixedFiltersData,
    },
    pipes: {
        title: 'Pipes',
        image: pipesImg,
        tagline: 'DURABLE PIPING',
        features: ['Heat Resistant', 'Warranty'],
        subcategories: [
            { slug: 'radiator', title: 'RADIATOR', fullTitle: 'Radiator Hoses', description: 'Durable rubber and silicone hoses for engine cooling systems.', image: pipesImg, dataKey: 'RADIATOR' },
            { slug: 'exhaust', title: 'EXHAUST', fullTitle: 'Exhaust Pipes', description: 'Stainless and aluminized steel pipes for exhaust systems.', image: pipesImg, dataKey: 'EXHAUST' },
            { slug: 'hose', title: 'HOSE', fullTitle: 'General Hoses', description: 'Multipurpose hoses for vacuum, fuel, and air lines.', image: pipesImg, dataKey: 'HOSE' },
        ],
        data: fixedPipesData,
    },
    logos: {
        title: 'Company Logos',
        image: logosImg,
        tagline: 'CUSTOM BRANDING',
        features: ['High Quality', 'Easy Install'],
        subcategories: [
            { slug: 'emblem', title: 'EMBLEM', fullTitle: 'Brand Emblems', description: 'Original and aftermarket emblems for major car brands.', image: logosImg, dataKey: 'EMBLEM' },
            { slug: 'decal', title: 'DECAL', fullTitle: 'Decals & Stickers', description: 'High-quality vinyl decals for exterior styling.', image: logosImg, dataKey: 'DECAL' },
            { slug: 'custom', title: 'CUSTOM', fullTitle: 'Custom Badges', description: 'Personalized nameplates and lettering services.', image: logosImg, dataKey: 'CUSTOM' },
        ],
        data: fixedLogosData,
    },
};

// Helper: get subcategory config by parentSlug + subSlug
export const getSubcategory = (parentSlug, subSlug) => {
    const parent = catalog[parentSlug];
    if (!parent) return null;
    return parent.subcategories.find(s => s.slug === subSlug?.toLowerCase()) || null;
};

// Helper: get product data for a subcategory
export const getProducts = (parentSlug, subSlug) => {
    const parent = catalog[parentSlug];
    const sub = getSubcategory(parentSlug, subSlug);
    if (!parent || !sub) return [];
    return parent.data[sub.dataKey] || [];
};

// Helper: get all products across all categories (for search)
export const getAllProducts = () => {
    const allProducts = [];
    for (const [parentSlug, parent] of Object.entries(catalog)) {
        for (const sub of parent.subcategories) {
            const products = parent.data[sub.dataKey] || [];
            products.forEach(product => {
                allProducts.push({
                    ...product,
                    categorySlug: parentSlug,
                    subcategorySlug: sub.slug,
                    categoryTitle: parent.title,
                    subcategoryTitle: sub.fullTitle,
                    image: sub.image,
                    tagline: parent.tagline,
                });
            });
        }
    }
    return allProducts;
};

// Mock reviews data
export const mockReviews = [
    { id: 1, name: 'Rajesh Kumar', rating: 5, date: '2026-04-15', comment: 'Excellent quality parts. Fits perfectly on my Maruti Suzuki. Will order again!' },
    { id: 2, name: 'Amit Patel', rating: 4, date: '2026-03-22', comment: 'Good product, delivery was fast. The finish could be slightly better.' },
    { id: 3, name: 'Suresh Sharma', rating: 5, date: '2026-02-10', comment: 'Best auto parts supplier in Delhi. Genuine parts at reasonable prices.' },
    { id: 4, name: 'Vikram Singh', rating: 4, date: '2026-01-28', comment: 'Ordered in bulk for my garage. Great quality and good B2B pricing.' },
    { id: 5, name: 'Deepak Gupta', rating: 5, date: '2025-12-15', comment: 'Premium quality clamps. Using them in my workshop for all custom exhaust jobs.' },
];

// Mock testimonials for landing page
export const testimonials = [
    { id: 1, name: 'Ravi Mechanics', role: 'Workshop Owner, Delhi', text: 'Arihant has been our go-to supplier for 10 years. Their clamps and bolts are unmatched in quality. Never had a single failure.', rating: 5 },
    { id: 2, name: 'FastTrack Auto', role: 'Fleet Manager, Mumbai', text: 'We manage 200+ vehicles. Arihant provides reliable parts on time, every time. Their bulk pricing is competitive and the quality is consistent.', rating: 5 },
    { id: 3, name: 'Sanjay Auto Exports', role: 'Export Business, Gurgaon', text: 'Exporting auto parts worldwide. Arihant\'s quality certifications and consistency make them our preferred domestic source.', rating: 4 },
];
