/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              CONSOLE COLOR UTILITIES                             ║
 * ║         Beautiful terminal output with chalk styling             ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const chalk = require('chalk');

const colors = {
    // ─── Standard Colors ───
    primary: chalk.hex('#6366f1'),
    secondary: chalk.hex('#8b5cf6'),
    success: chalk.hex('#22c55e'),
    error: chalk.hex('#ef4444'),
    warning: chalk.hex('#f59e0b'),
    info: chalk.hex('#3b82f6'),
    premium: chalk.hex('#f59e0b'),

    // ─── Text Styles ───
    bold: chalk.bold,
    dim: chalk.dim,
    italic: chalk.italic,
    underline: chalk.underline,

    // ─── Background Colors ───
    bgPrimary: chalk.bgHex('#6366f1').white,
    bgSuccess: chalk.bgHex('#22c55e').white,
    bgError: chalk.bgHex('#ef4444').white,
    bgWarning: chalk.bgHex('#f59e0b').white,

    // ─── Discord Colors (for embeds) ───
    discord: {
        blurple: 0x5865F2,
        green: 0x57F287,
        yellow: 0xFEE75C,
        fuchsia: 0xEB459E,
        red: 0xED4245,
        white: 0xFFFFFF,
        black: 0x23272A
    }
};

/**
 * Create a styled log prefix
 * @param {string} type - Log type
 * @returns {string} Styled prefix
 */
function getPrefix(type) {
    const prefixes = {
        info: colors.info('ℹ'),
        success: colors.success('✓'),
        error: colors.error('✗'),
        warning: colors.warning('⚠'),
        premium: colors.premium('★'),
        debug: colors.dim('◆'),
        command: colors.primary('⌘'),
        event: colors.secondary('⚡'),
        database: colors.info('🗄'),
        system: colors.bold('◈')
    };
    return prefixes[type] || prefixes.info;
}

/**
 * Styled console log
 * @param {string} type - Log type
 * @param {string} message - Message to log
 * @param {object} data - Additional data
 */
function log(type, message, data = null) {
    const prefix = getPrefix(type);
    const timestamp = colors.dim(`[${new Date().toLocaleTimeString()}]`);

    console.log(`${timestamp} ${prefix} ${message}`);

    if (data) {
        console.log(colors.dim('  └─'), data);
    }
}

/**
 * Create a beautiful banner
 * @param {string} text - Text to display
 */
function banner(text) {
    const figlet = require('figlet');
    return new Promise((resolve) => {
        figlet(text, {
            font: 'Small',
            horizontalLayout: 'default',
            verticalLayout: 'default'
        }, (err, data) => {
            if (err) {
                resolve(text);
                return;
            }
            resolve(data);
        });
    });
}

module.exports = {
    colors,
    getPrefix,
    log,
    banner
};