/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              GUILD DELETE EVENT                                  ║
 * ║         Bot leaves a server                                      ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const logger = require('../utils/logger');

module.exports = {
    name: 'guildDelete',
    once: false,

    execute(guild, client) {
        logger.guild('leave', guild);
    }
};