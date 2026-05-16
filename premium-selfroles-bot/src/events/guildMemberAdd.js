/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              GUILD MEMBER ADD EVENT                              ║
 * ║         Welcome messages and auto-role assignment                ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const settings = require('../../config/settings');
const db = require('../utils/database');
const logger = require('../utils/logger');
const { welcomeEmbed } = require('../utils/embeds');
const { sleep } = require('../utils/helpers');
const { log } = require('../utils/colors');

module.exports = {
    name: 'guildMemberAdd',
    once: false,

    async execute(member, client) {
        logger.member('join', member);

        // ─── Auto Role Assignment ───
        if (settings.autoRole.enabled && settings.autoRole.roles.length > 0) {
            try {
                // Check guild setting
                const autoRoleEnabled = await db.getGuildSetting(member.guild.id, 'autoRoleEnabled', true);

                if (autoRoleEnabled) {
                    // Wait a bit to avoid rate limits
                    await sleep(settings.autoRole.delay || 2000);

                    for (const roleId of settings.autoRole.roles) {
                        const role = await member.guild.roles.fetch(roleId).catch(() => null);
                        if (role) {
                            try {
                                await member.roles.add(roleId);
                                log('event', `Auto-assigned role ${role.name} to ${member.user.tag}`);
                            } catch (error) {
                                log('error', `Failed to auto-assign role ${roleId}: ${error.message}`);
                            }
                        }
                    }

                    logger.member('autoRole', member);
                }
            } catch (error) {
                log('error', `Auto-role error: ${error.message}`);
            }
        }

        // ─── Welcome Message ───
        try {
            const welcomeEnabled = await db.getGuildSetting(member.guild.id, 'welcomeEnabled', true);

            if (welcomeEnabled) {
                // Try to find a welcome channel (first text channel or system channel)
                const welcomeChannel = member.guild.systemChannel || 
                    member.guild.channels.cache.find(ch => 
                        ch.isTextBased() && 
                        !ch.isDMBased() && 
                        ch.permissionsFor(client.user)?.has('SendMessages')
                    );

                if (welcomeChannel) {
                    const embed = welcomeEmbed(member);
                    await welcomeChannel.send({ 
                        content: `👋 Welcome ${member.toString()}!`,
                        embeds: [embed] 
                    });
                }
            }
        } catch (error) {
            log('error', `Welcome message error: ${error.message}`);
        }
    }
};