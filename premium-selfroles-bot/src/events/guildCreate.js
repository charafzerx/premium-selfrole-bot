/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              GUILD CREATE EVENT                                  ║
 * ║         Bot joins a new server                                   ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const logger = require('../utils/logger');
const { createEmbed } = require('../utils/embeds');
const settings = require('../../config/settings');

module.exports = {
    name: 'guildCreate',
    once: false,

    async execute(guild, client) {
        logger.guild('join', guild, { memberCount: guild.memberCount });

        // Try to send a setup message to the system channel or first text channel
        try {
            const channel = guild.systemChannel || 
                guild.channels.cache.find(ch => 
                    ch.isTextBased() && 
                    !ch.isDMBased() && 
                    ch.permissionsFor(client.user)?.has('SendMessages')
                );

            if (channel) {
                const embed = createEmbed({
                    title: `🎉 Thanks for adding ${settings.bot.name}!`,
                    description: [
                        'I\'m here to help you create an amazing self-roles system!',
                        '',
                        '### 🚀 Quick Setup:',
                        '> 1. Configure your roles in `config/settings.js`',
                        '> 2. Run `/setup` in any channel',
                        '> 3. Members can start getting roles!',
                        '',
                        '### 📚 Need Help?',
                        '> Use `/help` to see all commands',
                        '> Use `/config` to customize settings',
                        '',
                        '*Make sure I have the **Manage Roles** permission!*'
                    ].join('\n'),
                    color: settings.bot.color.success,
                    thumbnail: client.user.displayAvatarURL({ dynamic: true })
                });

                await channel.send({ embeds: [embed] });
            }
        } catch (error) {
            // Silently fail if we can't send a message
        }
    }
};