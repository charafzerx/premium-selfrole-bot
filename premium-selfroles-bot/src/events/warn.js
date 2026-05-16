/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              WARN EVENT                                          ║
 * ║         Handle Discord.js warnings                               ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { log } = require('../utils/colors');

module.exports = {
    name: 'warn',
    once: false,

    execute(info, client) {
        log('warning', `Discord.js Warning: ${info}`);
    }
};