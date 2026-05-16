/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              GUILD MEMBER REMOVE EVENT                           ║
 * ║         Handle member departures                                 ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const logger = require('../utils/logger');
const { log } = require('../utils/colors');

module.exports = {
    name: 'guildMemberRemove',
    once: false,

    async execute(member, client) {
        logger.member('leave', member);

        // Clean up temporary roles for this user
        try {
            const db = require('../utils/database');
            const tempRoles = await db.getTemporaryRoles(member.id, member.guild.id);

            for (const tempRole of tempRoles) {
                await db.removeTemporaryRole(member.id, tempRole.roleId, member.guild.id);
            }

            if (tempRoles.length > 0) {
                log('info', `Cleaned up ${tempRoles.length} temporary roles for ${member.user.tag}`);
            }
        } catch (error) {
            log('error', `Failed to cleanup temp roles: ${error.message}`);
        }
    }
};