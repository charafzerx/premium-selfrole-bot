/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              UTILITY HELPERS                                     ║
 * ║         Common utility functions                                 ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const ms = require('ms');

/**
 * Parse duration string to milliseconds
 * @param {string} duration - Duration string (e.g., "1h", "30m")
 * @returns {number|null}
 */
function parseDuration(duration) {
    try {
        const parsed = ms(duration);
        return parsed > 0 ? parsed : null;
    } catch {
        return null;
    }
}

/**
 * Format milliseconds to readable string
 * @param {number} ms - Milliseconds
 * @returns {string}
 */
function formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
}

/**
 * Format number with commas
 * @param {number} num - Number to format
 * @returns {string}
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Truncate text to max length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string}
 */
function truncate(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
}

/**
 * Sleep for specified milliseconds
 * @param {number} ms - Milliseconds
 * @returns {Promise}
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Chunk array into smaller arrays
 * @param {array} array - Array to chunk
 * @param {number} size - Chunk size
 * @returns {array}
 */
function chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
        chunks.push(array.slice(i, i + size));
    }
    return chunks;
}

/**
 * Generate random string
 * @param {number} length - String length
 * @returns {string}
 */
function randomString(length = 10) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

/**
 * Check if string is valid URL
 * @param {string} string - String to check
 * @returns {boolean}
 */
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch {
        return false;
    }
}

/**
 * Escape markdown characters
 * @param {string} text - Text to escape
 * @returns {string}
 */
function escapeMarkdown(text) {
    return text
        .replace(/\*/g, '\*')
        .replace(/_/g, '\_')
        .replace(/`/g, '\`')
        .replace(/~/g, '\~');
}

/**
 * Get progress bar
 * @param {number} current - Current value
 * @param {number} total - Total value
 * @param {number} length - Bar length
 * @returns {string}
 */
function progressBar(current, total, length = 20) {
    const percent = current / total;
    const filled = Math.round(length * percent);
    const empty = length - filled;
    return '█'.repeat(filled) + '░'.repeat(empty) + ` ${Math.round(percent * 100)}%`;
}

/**
 * Deep clone object
 * @param {object} obj - Object to clone
 * @returns {object}
 */
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

module.exports = {
    parseDuration,
    formatDuration,
    formatNumber,
    truncate,
    sleep,
    chunkArray,
    randomString,
    isValidUrl,
    escapeMarkdown,
    progressBar,
    deepClone
};