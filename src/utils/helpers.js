// Utility helpers for the application

/**
 * Format currency in INR
 */
export const formatPrice = (price) => {
    return `₹${Number(price).toFixed(2)}`;
};

/**
 * Format price for display (no trailing zeros for whole numbers)
 */
export const formatPriceShort = (price) => {
    const num = Number(price);
    return num % 1 === 0 ? `₹${num}` : `₹${num.toFixed(2)}`;
};

/**
 * Generate a slug from text
 */
export const slugify = (text) => {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
};

/**
 * Truncate text to a max length
 */
export const truncate = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trim() + '...';
};

/**
 * Simple fuzzy search — checks if query chars appear in order in the target
 */
export const fuzzyMatch = (query, target) => {
    const q = query.toLowerCase();
    const t = target.toLowerCase();
    if (t.includes(q)) return true;
    let qi = 0;
    for (let ti = 0; ti < t.length && qi < q.length; ti++) {
        if (t[ti] === q[qi]) qi++;
    }
    return qi === q.length;
};

/**
 * Debounce utility
 */
export const debounce = (fn, delay = 300) => {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
};

/**
 * Get a random subset from an array
 */
export const getRandomItems = (arr, count) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
};

/**
 * Set document title per page
 */
export const setPageTitle = (title) => {
    document.title = title ? `${title} | Arihant AutoMobiles` : 'Arihant AutoMobiles | Premium Auto Parts & Components';
};
