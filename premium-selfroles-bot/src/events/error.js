/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              ERROR EVENT                                         ║
 * ║         Handle Discord.js errors                                 ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const logger = require('../utils/logger');
const { log } = require('../utils/colors');

module.exports = {
    name: 'error',
    once: false,

    execute(error, client) {
        logger.error('Discord.js', error);
        log('error', `Discord.js Error: ${error.message}`);
    }
};