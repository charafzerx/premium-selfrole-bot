/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              READY EVENT                                         ║
 * ║         Bot startup initialization                               ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { ActivityType } = require('discord.js');
const settings = require('../../config/settings');
const db = require('../utils/database');
const logger = require('../utils/logger');
const { log } = require('../utils/colors');

module.exports = {
    name: 'ready',
    once: true,

    async execute(client) {
        // Initialize database
        await db.init();

        // Set bot activity
        client.user.setActivity(settings.bot.status, {
            type: ActivityType[settings.bot.activityType] || ActivityType.Watching
        });

        // Log startup
        await logger.startup(client);

        // Start temporary role checker
        startTempRoleChecker(client);

        // Start stats logger (every hour)
        setInterval(() => logger.stats(client), 3600000);

        log('success', 'Bot is fully operational!');
    }
};

/**
 * Start the temporary role expiration checker
 */
function startTempRoleChecker(client) {
    const checkInterval = 60000; // Check every minute

    setInterval(async () => {
        try {
            const expiredRoles = await db.getExpiredRoles();

            for (const tempRole of expiredRoles) {
                const guild = client.guilds.cache.get(tempRole.guildId);
                if (!guild) continue;

                const member = await guild.members.fetch(tempRole.userId).catch(() => null);
                if (!member) {
                    await db.removeTemporaryRole(tempRole.userId, tempRole.roleId, tempRole.guildId);
                    continue;
                }

                const role = await guild.roles.fetch(tempRole.roleId).catch(() => null);
                if (!role) {
                    await db.removeTemporaryRole(tempRole.userId, tempRole.roleId, tempRole.guildId);
                    continue;
                }

                try {
                    await member.roles.remove(tempRole.roleId);
                    await db.removeTemporaryRole(tempRole.userId, tempRole.roleId, tempRole.guildId);

                    log('event', `Removed expired temporary role ${role.name} from ${member.user.tag}`);

                    // Try to notify user
                    try {
                        const { infoEmbed } = require('../utils/embeds');
                        await member.send({
                            embeds: [infoEmbed(
                                '⏱️ Temporary Role Expired',
                                `Your temporary role **${role.name}** in **${guild.name}** has expired.`
                            )]
                        });
                    } catch {
                        // User has DMs disabled
                    }
                } catch (error) {
                    log('error', `Failed to remove expired role: ${error.message}`);
                }
            }
        } catch (error) {
            log('error', `Temp role checker error: ${error.message}`);
        }
    }, checkInterval);

    log('info', 'Temporary role checker started (checking every 60s)');
}